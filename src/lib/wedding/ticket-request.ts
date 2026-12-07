import { z } from "zod";
import { LOCALES } from "@/i18n/config";
import type { TicketType } from "./ticket-types";

export { TICKET_TYPES, type TicketType } from "./ticket-types";

export const NAME_MAX_LENGTH = 80;

/** Error codes map 1:1 to `dictionary.rsvp.errors` keys — the server never returns prose. */
export type TicketLookupErrorCode = "nameRequired" | "nameTooLong";

/**
 * The guest only types their name: solo/couple and the printed names come from the
 * protocol's list, so nobody can pick a ticket type they were not invited with.
 */
export const ticketLookupSchema = z.object({
  fullName: z
    .string({ error: "nameRequired" satisfies TicketLookupErrorCode })
    .trim()
    .min(2, { error: "nameRequired" satisfies TicketLookupErrorCode })
    .max(NAME_MAX_LENGTH, { error: "nameTooLong" satisfies TicketLookupErrorCode })
    .regex(/\p{L}/u, { error: "nameRequired" satisfies TicketLookupErrorCode }),
  locale: z.enum(LOCALES),
});

export type TicketLookup = z.infer<typeof ticketLookupSchema>;

export function lookupErrorCode(error: z.ZodError): TicketLookupErrorCode | null {
  const issue = error.issues.find((i) => i.path[0] === "fullName");
  return issue ? (issue.message as TicketLookupErrorCode) : null;
}

/** Couple tickets admit 2 people — used for headcounts. */
export function seatsFor(type: TicketType): 1 | 2 {
  return type === "couple" ? 2 : 1;
}
