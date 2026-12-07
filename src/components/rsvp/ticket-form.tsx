"use client";

import { useActionState, useEffect, useState, type ReactNode } from "react";
import { DownloadIcon, MessageCircleIcon, SearchXIcon, TicketIcon } from "lucide-react";
import { lookupTicket, type TicketLookupState } from "@/server/actions/ticket";
import { NAME_MAX_LENGTH } from "@/lib/wedding/ticket-request";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import type { Locale } from "@/i18n/config";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Gold } from "@/components/typography";
import { cn } from "@/lib/utils";
import { rememberTicket, ticketPdfUrl, useRememberedTicket } from "./remembered-ticket";
import { TicketCard } from "./ticket-card";

type TicketFormProps = Readonly<{
  locale: Locale;
  labels: Dictionary["rsvp"];
  ticketLabels: Dictionary["ticketPdf"];
  whatsappUrl: string;
}>;

const INITIAL_STATE: TicketLookupState = { status: "idle" };

function DownloadLink({ publicCode, locale, label }: Readonly<{ publicCode: string; locale: Locale; label: string }>): ReactNode {
  return (
    <a href={`${ticketPdfUrl(publicCode)}?lang=${locale}`} download className={cn(buttonVariants({ size: "lg" }), "h-11 w-full text-base")}>
      <DownloadIcon aria-hidden />
      {label}
    </a>
  );
}

function NamesLine({ names }: Readonly<{ names: ReadonlyArray<string> }>): ReactNode {
  return (
    <p className="font-script text-3xl text-primary">
      {names.map((name, index) => (
        <span key={name}>
          {index > 0 && <Gold> & </Gold>}
          {name}
        </span>
      ))}
    </p>
  );
}

type InnerProps = TicketFormProps & Readonly<{ onReset: () => void; onFound: (publicCode: string) => void }>;

function LookupForm({ locale, labels, ticketLabels, whatsappUrl, onReset, onFound }: InnerProps): ReactNode {
  const [state, formAction, pending] = useActionState(lookupTicket, INITIAL_STATE);

  useEffect(() => {
    if (state.status !== "found") return;
    rememberTicket({ publicCode: state.ticket.publicCode, names: state.ticket.names });
    onFound(state.ticket.publicCode);
  }, [state, onFound]);

  if (state.status === "found") {
    return (
      <div className="space-y-5">
        <div className="space-y-1 text-center">
          <p className="font-script text-4xl text-primary">{labels.found.title}</p>
          <p className="text-muted-foreground">{labels.found.body}</p>
        </div>
        <TicketCard ticket={state.ticket} labels={ticketLabels} />
        <DownloadLink publicCode={state.ticket.publicCode} locale={locale} label={labels.found.download} />
        <Button variant="ghost" className="w-full" onClick={onReset}>
          {labels.found.notYou}
        </Button>
      </div>
    );
  }

  const fullName = state.status === "idle" ? "" : state.fullName;
  const error = state.status === "invalid" ? labels.errors[state.error] : null;

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Field data-invalid={error !== null}>
        <FieldLabel htmlFor="fullName">{labels.fullName}</FieldLabel>
        <Input
          id="fullName"
          name="fullName"
          required
          minLength={2}
          maxLength={NAME_MAX_LENGTH}
          autoComplete="name"
          autoCapitalize="words"
          placeholder={labels.fullNamePlaceholder}
          defaultValue={fullName}
          aria-invalid={error !== null}
          className="h-11 text-base"
        />
        {error && <FieldError>{error}</FieldError>}
      </Field>

      {state.status === "notFound" && (
        <Alert role="status">
          <SearchXIcon aria-hidden />
          <AlertTitle>{labels.notFound.title}</AlertTitle>
          <AlertDescription className="space-y-3">
            <p>{labels.notFound.body}</p>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "sm" })}>
              <MessageCircleIcon aria-hidden />
              {labels.notFound.contact}
            </a>
          </AlertDescription>
        </Alert>
      )}

      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {labels.errors.generic}
        </p>
      )}

      <Button type="submit" size="lg" className="h-11 w-full text-base" disabled={pending}>
        {pending ? labels.submitting : labels.submit}
      </Button>
    </form>
  );
}

export function TicketForm(props: TicketFormProps): ReactNode {
  // Remounting is the only way to reset useActionState ("not you? search another name").
  const [formKey, setFormKey] = useState(0);
  // Ticket shown in full right now — not repeated in the "remembered" banner.
  const [onScreenCode, setOnScreenCode] = useState<string | null>(null);
  const remembered = useRememberedTicket();
  const showRemembered = remembered !== null && remembered.publicCode !== onScreenCode;

  const reset = (): void => {
    setOnScreenCode(null);
    setFormKey((key) => key + 1);
  };

  return (
    <div className="space-y-6">
      {showRemembered && (
        <Alert>
          <TicketIcon aria-hidden />
          <AlertTitle>{props.labels.remembered}</AlertTitle>
          <AlertDescription className="space-y-3">
            <NamesLine names={remembered.names} />
            <DownloadLink publicCode={remembered.publicCode} locale={props.locale} label={props.labels.found.download} />
          </AlertDescription>
        </Alert>
      )}
      <LookupForm key={formKey} {...props} onReset={reset} onFound={setOnScreenCode} />
    </div>
  );
}
