"use server";

import { headers } from "next/headers";
import { retrieveTicketByName } from "@/server/tickets/service";
import { checkUrlFor, originFromHeaders, qrSvg } from "@/server/tickets/qr";
import { lookupErrorCode, ticketLookupSchema, type TicketLookupErrorCode } from "@/lib/wedding/ticket-request";
import type { TicketType } from "@/lib/wedding/ticket-types";

/** What the guest sees on screen — a ticket preview, never other guests' data. */
export type TicketPreview = Readonly<{
  publicCode: string;
  names: string[];
  ticketType: TicketType;
  tableNumber: number | null;
  /** Same QR as the PDF: the guest can simply show this screen at the door. */
  qrSvg: string;
}>;

export type TicketLookupState =
  | Readonly<{ status: "idle" }>
  | Readonly<{ status: "invalid"; error: TicketLookupErrorCode; fullName: string }>
  | Readonly<{ status: "notFound"; fullName: string }>
  | Readonly<{ status: "error"; fullName: string }>
  | Readonly<{ status: "found"; ticket: TicketPreview }>;

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function lookupTicket(_previous: TicketLookupState, formData: FormData): Promise<TicketLookupState> {
  const fullName = field(formData, "fullName");

  // Honeypot: invisible to humans, filled by naive bots. Same answer as a miss: no signal.
  if (field(formData, "website").trim() !== "") return { status: "notFound", fullName };

  const parsed = ticketLookupSchema.safeParse({ fullName, locale: field(formData, "locale") });
  if (!parsed.success) {
    const code = lookupErrorCode(parsed.error);
    return code ? { status: "invalid", error: code, fullName } : { status: "error", fullName };
  }

  try {
    const view = await retrieveTicketByName(parsed.data.fullName, parsed.data.locale);
    if (!view) return { status: "notFound", fullName };
    const { guest, ticket } = view;
    const checkUrl = checkUrlFor(originFromHeaders(await headers()), ticket.publicCode);
    return {
      status: "found",
      ticket: {
        publicCode: ticket.publicCode,
        names: [guest.displayName, guest.partnerName].filter((n): n is string => n !== null),
        ticketType: guest.ticketType,
        tableNumber: guest.tableNumber,
        qrSvg: await qrSvg(checkUrl),
      },
    };
  } catch (error: unknown) {
    console.error("[ticket] lookup failed", error);
    return { status: "error", fullName };
  }
}
