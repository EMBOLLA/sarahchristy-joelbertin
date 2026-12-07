import "server-only";
import { randomBytes } from "node:crypto";
import { asc, eq, isNotNull, or, sql } from "drizzle-orm";
import { getDb } from "@/server/db/client";
import { guests, tickets, type Guest, type Ticket } from "@/server/db/schema";
import { nameMatchKey } from "@/lib/wedding/names";
import type { Locale } from "@/i18n/config";

/** A guest-list entry and its ticket (if already issued). */
export type GuestTicket = Readonly<{ guest: Guest; ticket: Ticket | null }>;
/** An issued ticket and the guest it admits. */
export type TicketView = Readonly<{ guest: Guest; ticket: Ticket }>;

/** 128 bits, URL-safe: unguessable, so the QR needs no signature. */
function newPublicCode(): string {
  return randomBytes(16).toString("base64url");
}

/**
 * Exact match on the normalised, order-insensitive key — on either partner of a couple.
 * No fuzzy matching on purpose: suggestions would leak other guests' names.
 */
export async function findGuestByName(fullName: string): Promise<Guest | null> {
  const key = nameMatchKey(fullName);
  if (key === "") return null;
  const [guest] = await getDb()
    .select()
    .from(guests)
    .where(or(eq(guests.matchKey, key), eq(guests.partnerMatchKey, key)))
    .orderBy(asc(guests.createdAt))
    .limit(1);
  return guest ?? null;
}

/**
 * Idempotent: the unique constraint on guest_id makes concurrent calls converge on one ticket
 * (double tap, both partners retrieving at the same time).
 */
export async function issueTicket(guestId: string, locale: Locale): Promise<Ticket> {
  const db = getDb();
  await db.insert(tickets).values({ publicCode: newPublicCode(), guestId, locale }).onConflictDoNothing({ target: tickets.guestId });
  const [ticket] = await db.select().from(tickets).where(eq(tickets.guestId, guestId)).limit(1);
  if (!ticket) throw new Error(`Ticket missing after issue for guest ${guestId}`);
  return ticket;
}

/** Public flow: name → guest list → ticket. `null` when the name is not on the list. */
export async function retrieveTicketByName(fullName: string, locale: Locale): Promise<TicketView | null> {
  const guest = await findGuestByName(fullName);
  if (!guest) return null;
  return { guest, ticket: await issueTicket(guest.id, locale) };
}

export async function findTicketView(publicCode: string): Promise<TicketView | null> {
  const [row] = await getDb()
    .select({ ticket: tickets, guest: guests })
    .from(tickets)
    .innerJoin(guests, eq(tickets.guestId, guests.id))
    .where(eq(tickets.publicCode, publicCode))
    .limit(1);
  return row ?? null;
}

export async function listGuestTickets(): Promise<GuestTicket[]> {
  return getDb()
    .select({ guest: guests, ticket: tickets })
    .from(guests)
    .leftJoin(tickets, eq(tickets.guestId, guests.id))
    .orderBy(asc(guests.displayName));
}

export async function setCheckedIn(publicCode: string, checkedIn: boolean): Promise<void> {
  await getDb()
    .update(tickets)
    .set({ checkedInAt: checkedIn ? new Date() : null })
    .where(eq(tickets.publicCode, publicCode));
}

/** Door check-in for a guest who never retrieved a ticket: issues one on the fly. */
export async function setGuestCheckedIn(guestId: string, checkedIn: boolean, locale: Locale): Promise<void> {
  const ticket = await issueTicket(guestId, locale);
  await setCheckedIn(ticket.publicCode, checkedIn);
}

export type TicketStats = Readonly<{
  entries: number;
  people: number;
  ticketsIssued: number;
  checkedInPeople: number;
}>;

const SEATS = sql<number>`case when ${guests.ticketType} = 'couple' then 2 else 1 end`;

export async function getTicketStats(): Promise<TicketStats> {
  const [row] = await getDb()
    .select({
      entries: sql<number>`count(*)::int`,
      people: sql<number>`coalesce(sum(${SEATS}), 0)::int`,
      ticketsIssued: sql<number>`count(${tickets.id})::int`,
      checkedInPeople: sql<number>`coalesce(sum(${SEATS}) filter (where ${isNotNull(tickets.checkedInAt)}), 0)::int`,
    })
    .from(guests)
    .leftJoin(tickets, eq(tickets.guestId, guests.id));
  return row ?? { entries: 0, people: 0, ticketsIssued: 0, checkedInPeople: 0 };
}
