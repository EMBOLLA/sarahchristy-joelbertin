import type { ReactNode } from "react";
import { CalendarPlusIcon, MessageCircleIcon } from "lucide-react";
import { WEDDING } from "@/config/wedding";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import type { Locale } from "@/i18n/config";
import { buildGoogleCalendarUrl } from "@/lib/wedding/calendar";
import { weddingCalendarEvent } from "@/lib/wedding/wedding-event";
import { EnvelopeHero } from "@/components/hero/envelope-hero";
import { RevealText } from "@/components/motion/reveal-text";
import { SaveTheDate } from "@/components/sections/save-the-date";
import { OurStory, type StoryChapter } from "@/components/sections/our-story";
import { Countdown } from "@/components/sections/countdown";
import { Schedule, type ScheduleItemView } from "@/components/sections/schedule";
import { VenueCard } from "@/components/sections/venue-card";
import { Faq } from "@/components/sections/faq";
import { WeddingDay } from "@/components/sections/wedding-day";
import { TicketForm } from "@/components/rsvp/ticket-form";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Gold, Ornament, Section } from "@/components/typography";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function scheduleItems(dict: Dictionary, locale: Locale): ScheduleItemView[] {
  const time = new Intl.DateTimeFormat(locale, { timeStyle: "short", timeZone: WEDDING.timeZone });
  return WEDDING.schedule.map((step) => ({
    id: step.id,
    at: step.at,
    time: time.format(new Date(step.at)),
    title: dict.schedule.items[step.id].title,
    description: dict.schedule.items[step.id].description,
    venue: WEDDING[step.venue].name,
  }));
}

function storyChapters(dict: Dictionary): StoryChapter[] {
  const { meeting, together, proposal } = dict.story.chapters;
  return [
    { id: "meeting", photo: "story-1", focus: "45% 30%", ...meeting },
    { id: "together", photo: "story-2", focus: "50% 35%", ...together },
    { id: "proposal", photo: "story-3", focus: "50% 30%", ...proposal },
  ];
}

function CalendarLinks({ locale, labels }: Readonly<{ locale: Locale; labels: Dictionary["countdown"] }>): ReactNode {
  return (
    <div className="space-y-2 text-center">
      <p className="flex items-center justify-center gap-2 text-sm tracking-[0.15em] text-muted-foreground uppercase">
        <CalendarPlusIcon className="size-4 text-gold" aria-hidden />
        {labels.addToCalendar}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <a href={`/api/calendar/${locale}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          {labels.calendarApple}
        </a>
        <a
          href={buildGoogleCalendarUrl(weddingCalendarEvent(locale))}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          {labels.calendarGoogle}
        </a>
      </div>
    </div>
  );
}

/** Narrow, centred column for text sections (full-bleed photo sections sit outside it). */
function Column({ children }: Readonly<{ children: ReactNode }>): ReactNode {
  return <div className="mx-auto w-full max-w-md">{children}</div>;
}

export default async function HomePage(): Promise<ReactNode> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  const ceremony = new Date(WEDDING.ceremonyAt);
  const longDate = new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: WEDDING.timeZone }).format(ceremony);
  const dottedDate = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: WEDDING.timeZone })
    .format(ceremony)
    .replaceAll("/", " · ");
  const whatsappUrl = `https://wa.me/${WEDDING.contact.whatsapp}`;
  const { first, second } = WEDDING.couple;

  return (
    <>
      <WeddingDay ceremonyIso={WEDDING.ceremonyAt} timeZone={WEDDING.timeZone} banner={dict.weddingDay.banner} />

      <main className="relative w-full overflow-x-clip bg-background">
        {/* Anchored to the top of the content (below the wedding-day banner), never over other sections. */}
        <header className="absolute top-0 right-0 z-10 p-3">
          <LanguageSwitcher target={locale === "fr" ? "en" : "fr"} label={dict.language.switchTo} />
        </header>

        <EnvelopeHero
          first={first}
          second={second}
          dateLabel={dottedDate}
          addressLabel={dict.hero.address}
          scrollHint={dict.hero.scrollHint}
          altCouple={dict.hero.altCouple}
        />

        <Column>
          <section className="space-y-6 px-6 pt-16 pb-24 text-center">
            <RevealText className="text-xs tracking-[0.35em] text-muted-foreground uppercase">{dict.invitation.eyebrow}</RevealText>
            <RevealText as="h1" className="font-script text-6xl leading-[1.1] text-primary" delay={0.1}>
              <Gold>{first.charAt(0)}</Gold>
              {first.slice(1)}
              <Gold className="block text-5xl">&</Gold>
              <Gold>{second.charAt(0)}</Gold>
              {second.slice(1)}
            </RevealText>
            <Ornament />
            <RevealText className="text-lg text-muted-foreground" delay={0.2}>
              {dict.hero.invitation}
            </RevealText>
            <RevealText className="font-heading text-xl tracking-[0.12em] text-primary uppercase" delay={0.3}>
              {longDate}
              <span className="mt-1 block text-base tracking-[0.2em] text-foreground normal-case">{dict.invitation.place}</span>
            </RevealText>
            <a href="#rsvp" className={cn(buttonVariants({ size: "lg" }), "h-11 px-6 text-base")}>
              {dict.hero.cta}
            </a>
          </section>
        </Column>

        <SaveTheDate eyebrow={dict.saveTheDate.eyebrow} dateLabel={longDate} placeLabel={dict.invitation.place} alt={dict.saveTheDate.alt} />

        <Column>
          <Section title={dict.countdown.title}>
            <Countdown targetIso={WEDDING.ceremonyAt} timeZone={WEDDING.timeZone} locale={locale} labels={dict.countdown} />
            <CalendarLinks locale={locale} labels={dict.countdown} />
          </Section>
        </Column>

        <OurStory title={dict.story.title} chapters={storyChapters(dict)} />

        <Column>
          <Section title={dict.schedule.title}>
            <Schedule items={scheduleItems(dict, locale)} timeZone={WEDDING.timeZone} nowLabel={dict.schedule.now} />
          </Section>

          <Section title={dict.venue.title}>
            <div className="space-y-4">
              <VenueCard label={dict.venue.ceremony} venue={WEDDING.ceremony} openInLabel={dict.venue.openIn} />
              <VenueCard label={dict.venue.reception} venue={WEDDING.reception} openInLabel={dict.venue.openIn} />
            </div>
          </Section>

          <Section title={dict.dressCode.title}>
            <p className="text-center text-lg">{dict.dressCode.body}</p>
          </Section>

          <Section id="rsvp" title={dict.rsvp.title}>
            <p className="text-center text-muted-foreground">{dict.rsvp.intro}</p>
            <TicketForm locale={locale} labels={dict.rsvp} ticketLabels={dict.ticketPdf} whatsappUrl={whatsappUrl} />
          </Section>

          <Section id="faq" title={dict.faq.title}>
            <Faq locale={locale} emptyLabel={dict.faq.empty} />
          </Section>

          <Section title={dict.contact.title} className="pb-16">
            <p className="text-center text-muted-foreground">{dict.contact.body}</p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 w-full text-base")}
            >
              <MessageCircleIcon aria-hidden />
              {dict.contact.cta}
            </a>
          </Section>
        </Column>

        <footer className="border-t border-gold/40 px-6 py-8 text-center text-xs tracking-[0.15em] text-muted-foreground">
          <p className="font-script text-3xl tracking-normal text-primary normal-case">
            <Gold>{first.charAt(0)}</Gold> & <Gold>{second.charAt(0)}</Gold>
          </p>
          <p className="mt-2 uppercase">{dottedDate}</p>
          <p className="mt-3">{dict.footer.credit}</p>
        </footer>
      </main>
    </>
  );
}
