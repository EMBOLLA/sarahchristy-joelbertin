import { describe, expect, it } from "vitest";
import { parseGuestCsv, toCsv } from "./csv";
import { buildGoogleCalendarUrl, buildIcs, type CalendarEvent } from "./wedding/calendar";
import { lookupErrorCode, ticketLookupSchema } from "./wedding/ticket-request";
import { safeNextPath } from "./safe-redirect";

describe("parseGuestCsv", () => {
  it("parses Excel paste with header, infers type, validates tables", () => {
    const { rows, errors } = parseGuestCsv(
      "Nom;Partenaire;Type;Table\nJean Mbeki;Marie Mbeki;;3\nPaul Ndong;;solo;\n\nX;;;",
      12,
    );
    expect(rows).toEqual([
      { displayName: "Jean Mbeki", partnerName: "Marie Mbeki", ticketType: "couple", tableNumber: 3 },
      { displayName: "Paul Ndong", partnerName: null, ticketType: "solo", tableNumber: null },
    ]);
    expect(errors).toEqual([{ line: 5, message: "Nom manquant" }]);
  });

  it("requires a partner for couples and forbids one for solos", () => {
    const { rows, errors } = parseGuestCsv("A B;;couple;\nC D;E F;solo;", 12);
    expect(rows).toEqual([]);
    expect(errors.map((e) => e.line)).toEqual([1, 2]);
  });

  it("rejects out-of-range tables and unknown types", () => {
    const { errors } = parseGuestCsv("A B\t\t\t13\nC D,,trio,", 12);
    expect(errors.map((e) => e.line)).toEqual([1, 2]);
  });
});

describe("toCsv", () => {
  it("escapes separators and quotes, prefixes a BOM", () => {
    expect(toCsv([["a;b", 'say "hi"', "ok"]])).toBe('﻿"a;b";"say ""hi""";ok\r\n');
  });
});

describe("calendar", () => {
  const event: CalendarEvent = {
    uid: "x@y",
    title: "Mariage, enfin",
    description: "Line1\nLine2",
    location: "Mairie; Paris",
    start: new Date("2027-06-12T12:00:00Z"),
    end: new Date("2027-06-13T00:00:00Z"),
  };

  it("produces RFC 5545 text with escaping and CRLF", () => {
    const ics = buildIcs(event, new Date("2026-01-01T00:00:00Z"));
    expect(ics).toContain("DTSTART:20270612T120000Z\r\n");
    expect(ics).toContain("SUMMARY:Mariage\\, enfin\r\n");
    expect(ics).toContain("LOCATION:Mairie\\; Paris\r\n");
    expect(ics).toContain("DESCRIPTION:Line1\\nLine2\r\n");
  });

  it("builds a Google Calendar template link", () => {
    expect(buildGoogleCalendarUrl(event)).toContain("dates=20270612T120000Z%2F20270613T000000Z");
  });
});

describe("ticketLookupSchema", () => {
  it("trims the name and accepts it", () => {
    const result = ticketLookupSchema.safeParse({ fullName: "  Paul Ndong  ", locale: "en" });
    expect(result.success && result.data.fullName).toBe("Paul Ndong");
  });

  it("maps invalid names to dictionary error codes", () => {
    const noLetters = ticketLookupSchema.safeParse({ fullName: "1234", locale: "fr" });
    expect(noLetters.success ? null : lookupErrorCode(noLetters.error)).toBe("nameRequired");
    const tooLong = ticketLookupSchema.safeParse({ fullName: "a".repeat(81), locale: "fr" });
    expect(tooLong.success ? null : lookupErrorCode(tooLong.error)).toBe("nameTooLong");
  });

  it("gives no field code for a tampered locale", () => {
    const result = ticketLookupSchema.safeParse({ fullName: "Paul Ndong", locale: "de" });
    expect(result.success ? "ok" : lookupErrorCode(result.error)).toBeNull();
  });
});

describe("safeNextPath", () => {
  it("only allows internal admin/check paths", () => {
    expect(safeNextPath("/fr/check/abc_DEF-123", "/fr/admin")).toBe("/fr/check/abc_DEF-123");
    expect(safeNextPath("//evil.com", "/fr/admin")).toBe("/fr/admin");
    expect(safeNextPath("https://evil.com/fr/check/x", "/fr/admin")).toBe("/fr/admin");
    expect(safeNextPath("/fr/check/x/../../y", "/fr/admin")).toBe("/fr/admin");
    expect(safeNextPath(null, "/en/admin")).toBe("/en/admin");
  });
});
