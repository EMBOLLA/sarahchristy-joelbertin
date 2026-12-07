import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { TICKET_TYPES } from "../../lib/wedding/ticket-types";

export const ticketType = pgEnum("ticket_type", TICKET_TYPES);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/** Expected guests, imported/managed by the protocol team. */
export const guests = pgTable(
  "guests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    displayName: text("display_name").notNull(),
    partnerName: text("partner_name"),
    /** `nameMatchKey(displayName)` — see src/lib/wedding/names.ts */
    matchKey: text("match_key").notNull(),
    partnerMatchKey: text("partner_match_key"),
    ticketType: ticketType("ticket_type").notNull(),
    tableNumber: integer("table_number"),
    notes: text("notes"),
    ...timestamps,
  },
  (t) => [
    index("guests_match_key_idx").on(t.matchKey),
    index("guests_partner_match_key_idx").on(t.partnerMatchKey),
    check("guests_table_positive", sql`${t.tableNumber} IS NULL OR ${t.tableNumber} > 0`),
  ],
);

/**
 * A ticket is the pass issued to ONE guest-list entry (solo or couple), created the first time
 * the guest finds their name on the site — or by the protocol from the back-office.
 * Names and solo/couple come from `guests` only: a single source of truth, so a solo guest
 * can never obtain a couple ticket.
 */
export const tickets = pgTable("tickets", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Opaque, unguessable id encoded in the QR code (≥128 bits). Never the PK. */
  publicCode: text("public_code").notNull().unique(),
  guestId: uuid("guest_id")
    .notNull()
    .unique()
    .references(() => guests.id, { onDelete: "cascade" }),
  /** Language of the first retrieval (default language of the PDF). */
  locale: text("locale").notNull(),
  checkedInAt: timestamp("checked_in_at", { withTimezone: true }),
  ...timestamps,
});

/** Bilingual FAQ, editable from the back-office. */
export const faqItems = pgTable("faq_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  questionFr: text("question_fr").notNull(),
  answerFr: text("answer_fr").notNull(),
  questionEn: text("question_en").notNull(),
  answerEn: text("answer_en").notNull(),
  position: integer("position").notNull().default(0),
  published: boolean("published").notNull().default(true),
  ...timestamps,
});

export type Guest = typeof guests.$inferSelect;
export type NewGuest = typeof guests.$inferInsert;
export type Ticket = typeof tickets.$inferSelect;
export type NewTicket = typeof tickets.$inferInsert;
export type FaqItem = typeof faqItems.$inferSelect;
