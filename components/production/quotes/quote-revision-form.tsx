"use client";

import { useState, type FormEvent } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { productionQuotes } from "@/lib/i18n/fr/production-quotes";
import { requestQuoteRevision } from "@/lib/production/quotes/actions";

const fr = { dialogs, productionQuotes };

const t = fr.productionQuotes.revision;

/** « Demander une révision du devis » (proto): the reason, sent to the
 * company; the validated version stays the reference meanwhile. */
export function QuoteRevisionForm({
  projectId,
  sheetId,
  activeNumber,
  companyName,
}: {
  projectId: string;
  sheetId: string;
  activeNumber: number;
  companyName: string;
}) {
  const [open, setOpen] = useState(false);
  const [missing, setMissing] = useState(false);
  const { pending, error, run } = useWriteSubmit(
    () => setOpen(false),
    fr.productionQuotes.done.revision,
  );
  if (!open)
    return (
      <div>
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
          {t.open}
        </Button>
      </div>
    );
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = String(
      new FormData(event.currentTarget).get("reason") ?? "",
    ).trim();
    if (!reason) return setMissing(true);
    run(() => requestQuoteRevision({ projectId, sheetId, reason }));
  }
  return (
    <form
      noValidate
      onSubmit={submit}
      className="flex flex-col gap-3 rounded-xl bg-[var(--surface-soft)] p-4"
    >
      <h3 className="font-semibold">{t.open}</h3>
      <p className="text-[color:var(--text-secondary)]">
        {t.note(activeNumber)}
      </p>
      <TextareaField
        name="reason"
        label={t.reason}
        placeholder={t.reasonPlaceholder}
        required
        rows={2}
        maxLength={1000}
        error={missing ? t.reasonRequired : undefined}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setOpen(false)}
        >
          {fr.dialogs.cancel}
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={pending}
          aria-busy={pending || undefined}
        >
          {t.submit(companyName)}
        </Button>
      </div>
    </form>
  );
}
