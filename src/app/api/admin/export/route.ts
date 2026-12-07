import { isAdmin } from "@/server/auth/session";
import { listGuestTickets } from "@/server/tickets/service";
import { toCsv } from "@/lib/csv";
import { seatsFor } from "@/lib/wedding/ticket-request";

export async function GET(): Promise<Response> {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });

  const entries = await listGuestTickets();
  const csv = toCsv([
    ["Nom", "Partenaire", "Type", "Personnes", "Table", "Billet retiré le", "Entré à", "Réf."],
    ...entries.map(({ guest, ticket }) => [
      guest.displayName,
      guest.partnerName ?? "",
      guest.ticketType,
      String(seatsFor(guest.ticketType)),
      guest.tableNumber === null ? "" : String(guest.tableNumber),
      ticket?.createdAt.toISOString() ?? "",
      ticket?.checkedInAt?.toISOString() ?? "",
      ticket?.publicCode.slice(0, 8) ?? "",
    ]),
  ]);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="invites-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
