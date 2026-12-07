import type { TicketType } from "@/lib/wedding/ticket-request";

/**
 * Where dynamic content lands on the ticket, in PDF points (1/72 inch), origin BOTTOM-LEFT.
 * When the real templates arrive (assets/tickets/ticket-{solo,couple}.pdf), only these
 * numbers need adjusting — see docs/TICKETS.md.
 */

export type TextSlot = Readonly<{
  /** Horizontal center of the text. */
  centerX: number;
  /** Baseline of the first line. */
  y: number;
  /** Text shrinks from maxSize down to minSize to fit this width. */
  maxWidth: number;
  maxSize: number;
  minSize: number;
  lineGap: number;
}>;

/** A face bleeding off a page corner: `x`/`y` place the image's bottom-left corner. */
export type FaceSlot = Readonly<{ x: number; y: number; height: number }>;

export type TicketLayout = Readonly<{
  /** Page size used only when no template exists (A5 portrait). */
  pageSize: readonly [number, number];
  names: TextSlot;
  admits: Readonly<{ centerX: number; y: number; size: number }>;
  table: Readonly<{ centerX: number; y: number; size: number }>;
  qr: Readonly<{ x: number; y: number; size: number }>;
  reference: Readonly<{ centerX: number; y: number; size: number }>;
  /** Joël top-left, Sarah bottom-right: they look at each other across the ticket, as in the hero photo. */
  faces: Readonly<{ joel: FaceSlot; sarah: FaceSlot }> | null;
}>;

const BASE: TicketLayout = {
  pageSize: [420, 595],
  names: { centerX: 210, y: 330, maxWidth: 300, maxSize: 34, minSize: 18, lineGap: 6 },
  admits: { centerX: 210, y: 246, size: 11 },
  table: { centerX: 210, y: 224, size: 14 },
  qr: { x: 162, y: 88, size: 96 },
  reference: { centerX: 210, y: 74, size: 8 },
  faces: {
    joel: { x: -8, y: 420, height: 182 },
    sarah: { x: 352, y: -6, height: 250 },
  },
};

export const TICKET_LAYOUTS: Readonly<Record<TicketType, TicketLayout>> = {
  solo: BASE,
  couple: { ...BASE, names: { ...BASE.names, y: 348, maxSize: 30 } },
};
