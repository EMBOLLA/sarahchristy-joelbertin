import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { FileTextIcon, ScanLineIcon, SearchIcon } from "lucide-react";
import { WEDDING } from "@/config/wedding";
import { requireAdminPage } from "@/server/auth/guard";
import { getTicketStats, listGuestTickets, type GuestTicket } from "@/server/tickets/service";
import { issueTicketAction, setGuestCheckedInAction } from "@/server/actions/admin";
import { getLocale } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import { nameMatchKey } from "@/lib/wedding/names";
import { AdminCard, LoadingBlock, Stat } from "@/components/admin/ui";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const FILTERS = {
  all: "Tous",
  retrieved: "Billet retiré",
  waiting: "Pas encore retiré",
  in: "Entrés",
  out: "Pas encore entrés",
} as const;
type Filter = keyof typeof FILTERS;

function isFilter(value: unknown): value is Filter {
  return typeof value === "string" && value in FILTERS;
}

function matches({ guest, ticket }: GuestTicket, filter: Filter, query: string): boolean {
  const byFilter =
    filter === "all" ||
    (filter === "retrieved" && ticket !== null) ||
    (filter === "waiting" && ticket === null) ||
    (filter === "in" && ticket?.checkedInAt != null) ||
    (filter === "out" && ticket?.checkedInAt == null);
  if (!byFilter || query === "") return byFilter;
  const haystack = nameMatchKey(`${guest.displayName} ${guest.partnerName ?? ""}`);
  return query.split(" ").every((word) => haystack.includes(word));
}

const timeFormat = new Intl.DateTimeFormat("fr-FR", { timeStyle: "short", timeZone: WEDDING.timeZone });
const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: WEDDING.timeZone });

function GuestCard({ entry, locale }: Readonly<{ entry: GuestTicket; locale: Locale }>): ReactNode {
  const { guest, ticket } = entry;
  const names = [guest.displayName, guest.partnerName].filter(Boolean).join(" & ");
  const checkedInAt = ticket?.checkedInAt ?? null;

  return (
    <AdminCard className={cn(checkedInAt && "border-emerald-600/60")}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-heading text-lg">{names}</p>
          <p className="text-xs text-muted-foreground">
            {ticket ? `Billet retiré le ${dateFormat.format(ticket.createdAt)} · Réf. ${ticket.publicCode.slice(0, 8)}` : "Billet pas encore retiré"}
          </p>
        </div>
        <div className="flex flex-wrap gap-1">
          <Badge variant="outline">{guest.ticketType === "couple" ? "Couple" : "Solo"}</Badge>
          <Badge variant="outline">{guest.tableNumber === null ? "Sans table" : `Table ${guest.tableNumber}`}</Badge>
          {checkedInAt && <Badge>Entré {timeFormat.format(checkedInAt)}</Badge>}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <form action={setGuestCheckedInAction.bind(null, guest.id, checkedInAt === null)}>
          <ConfirmSubmit
            size="sm"
            variant={checkedInAt === null ? "default" : "outline"}
            confirmMessage={checkedInAt === null ? undefined : `Annuler l'entrée de ${names} ?`}
          >
            {checkedInAt === null ? "Valider l'entrée" : "Annuler l'entrée"}
          </ConfirmSubmit>
        </form>
        {ticket ? (
          <>
            <Link href={`/${locale}/check/${ticket.publicCode}`} className={buttonVariants({ size: "sm", variant: "outline" })}>
              <ScanLineIcon aria-hidden /> Fiche
            </Link>
            <a
              href={`/api/tickets/${ticket.publicCode}/pdf?inline=1`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ size: "sm", variant: "outline" })}
            >
              <FileTextIcon aria-hidden /> PDF
            </a>
          </>
        ) : (
          <form action={issueTicketAction.bind(null, guest.id)}>
            <ConfirmSubmit size="sm" variant="outline">
              <FileTextIcon aria-hidden /> Créer le billet
            </ConfirmSubmit>
          </form>
        )}
      </div>
    </AdminCard>
  );
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function EntriesContent({ searchParams }: Readonly<{ searchParams: SearchParams }>): Promise<ReactNode> {
  await requireAdminPage();
  const params = await searchParams;
  const filter: Filter = isFilter(params.filter) ? params.filter : "all";
  const rawQuery = typeof params.q === "string" ? params.q : "";
  const query = nameMatchKey(rawQuery);
  const [stats, entries, locale] = await Promise.all([getTicketStats(), listGuestTickets(), getLocale()]);
  const visible = entries.filter((entry) => matches(entry, filter, query));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Invitations" value={stats.entries} />
        <Stat label="Personnes" value={stats.people} />
        <Stat label="Billets retirés" value={stats.ticketsIssued} />
        <Stat label="Entrés (pers.)" value={stats.checkedInPeople} />
      </div>

      {/* Plain GET form: works without JS, keeps the filter in the URL. */}
      <form className="flex gap-2" role="search">
        <input type="hidden" name="filter" value={filter} />
        <Input name="q" defaultValue={rawQuery} placeholder="Rechercher un nom…" aria-label="Rechercher un invité" />
        <button type="submit" className={buttonVariants({ variant: "outline" })} aria-label="Rechercher">
          <SearchIcon aria-hidden />
        </button>
      </form>

      <nav className="flex flex-wrap gap-1" aria-label="Filtrer">
        {(Object.keys(FILTERS) as Filter[]).map((key) => {
          const search = new URLSearchParams();
          if (key !== "all") search.set("filter", key);
          if (rawQuery) search.set("q", rawQuery);
          return (
            <Link
              key={key}
              href={`?${search.toString()}`}
              className={buttonVariants({ size: "sm", variant: key === filter ? "default" : "ghost" })}
            >
              {FILTERS[key]}
            </Link>
          );
        })}
      </nav>

      {visible.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">
          {entries.length === 0 ? "La liste des invités est vide : commencez par « Invités & tables »." : "Aucun résultat."}
        </p>
      ) : (
        <div className="space-y-3">
          {visible.map((entry) => (
            <GuestCard key={entry.guest.id} entry={entry} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminEntriesPage({ searchParams }: PageProps<"/[lang]/admin">): ReactNode {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <EntriesContent searchParams={searchParams} />
    </Suspense>
  );
}
