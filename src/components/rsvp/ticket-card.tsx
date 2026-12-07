import type { ReactNode } from "react";
import { WEDDING } from "@/config/wedding";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import type { TicketPreview } from "@/server/actions/ticket";
import { MediaImage } from "@/components/media-image";
import { Gold } from "@/components/typography";

type TicketCardProps = Readonly<{ ticket: TicketPreview; labels: Dictionary["ticketPdf"] }>;

function GoldInitial({ text }: Readonly<{ text: string }>): ReactNode {
  return (
    <>
      <Gold>{text.charAt(0)}</Gold>
      {text.slice(1)}
    </>
  );
}

/**
 * On-screen twin of the PDF ticket — same composition (faces bleeding off two corners,
 * looking at each other across the card) and the same scannable QR code.
 */
export function TicketCard({ ticket, labels }: TicketCardProps): ReactNode {
  return (
    <article
      aria-label={labels.heading}
      className="relative isolate overflow-hidden border-[1.5px] border-primary bg-[#faf6f0] px-6 pt-8 pb-6 text-center shadow-[0_18px_40px_-20px_rgb(62_44_35/0.45)]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-1.5 border border-gold/80" />
      <MediaImage
        name="hero/head-joel"
        alt=""
        aria-hidden
        sizes="160px"
        className="pointer-events-none absolute -top-2 -left-4 -z-10 w-[38%] opacity-95"
      />
      <MediaImage
        name="hero/head-sarah"
        alt=""
        aria-hidden
        sizes="90px"
        className="pointer-events-none absolute -right-1 -bottom-3 -z-10 w-[20%] opacity-95"
      />

      <div className="ml-[30%] space-y-0.5">
        <p className="font-script text-2xl leading-tight text-primary">
          <GoldInitial text={WEDDING.couple.first} /> <Gold>&</Gold> <GoldInitial text={WEDDING.couple.second} />
        </p>
      </div>

      <div className="mx-auto my-5 h-px w-24 bg-gold" />
      <p className="text-xs tracking-[0.25em] text-primary uppercase">{labels.heading}</p>

      <div className="my-4 space-y-1 font-script text-4xl leading-tight text-primary">
        {ticket.names.map((name, index) => (
          <p key={name}>
            {index > 0 && <Gold className="block text-2xl">&</Gold>}
            <GoldInitial text={name} />
          </p>
        ))}
      </div>

      <p className="text-sm">{labels.admits[ticket.ticketType]}</p>
      <p className="font-heading text-xl text-primary">
        {ticket.tableNumber === null ? labels.tableTbd : `${labels.table} ${ticket.tableNumber}`}
      </p>

      <div
        className="mx-auto mt-4 w-36 max-w-[45%] [&>svg]:h-auto [&>svg]:w-full"
        role="img"
        aria-label="QR code"
        // Trusted: SVG generated server-side by the `qrcode` library from our own URL.
        dangerouslySetInnerHTML={{ __html: ticket.qrSvg }}
      />
      <p className="mt-1 text-[0.7rem] text-muted-foreground">
        {labels.reference} {ticket.publicCode.slice(0, 8)} · {labels.scanHint}
      </p>
    </article>
  );
}
