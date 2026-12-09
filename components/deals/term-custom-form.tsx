"use client";

import { useState, type FormEvent } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { addCustomDealTerm, setDealTerm } from "@/lib/deals/term-actions";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";

const t = dealTerms;

type Errors = { label?: string; text?: string };

/**
 * « Ajouter un terme » (proto « Parcours d'un deal » v5, fiche `add`, Ibé
 * 30/11/2026: « rajouter, je ne sais pas, compte YouTube »): « Terme * »
 * then « Ce qui est convenu * », each missing one in red after a try, the
 * first focused. With `term`, the same form changes a term added (its
 * label and what is agreed) and offers to take it out.
 */
export function TermCustomForm({
  dealId,
  term,
  defaultLabel = "",
  onDone,
}: {
  dealId: string;
  // The term added to change; none: a new one.
  term?: { key: string; label: string; text: string };
  // « Définir » a term by its name: the label prefilled.
  defaultLabel?: string;
  onDone: () => void;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const { pending, error, run } = useWriteSubmit(
    onDone,
    term ? t.custom.saved : t.custom.done,
  );
  const missing = Object.values(errors).filter(Boolean).length;

  function submit(event: FormEvent<HTMLFormElement>) {
    // A form opened from this one (none today) never submits it.
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const label = String(data.get("label") ?? "").trim();
    const text = String(data.get("text") ?? "").trim();
    const next: Errors = {
      label: label ? undefined : t.errors.label,
      text: text ? undefined : t.errors.value,
    };
    setErrors(next);
    if (next.label || next.text) {
      document.getElementById(next.label ? "term-label" : "term-text")?.focus();
      return;
    }
    run(() =>
      term
        ? setDealTerm({
            dealId,
            key: term.key,
            state: "confirmed",
            value: { label, text },
          })
        : addCustomDealTerm({ dealId, label, text }),
    );
  }

  return (
    <form noValidate className="flex flex-col gap-5" onSubmit={submit}>
      <div className="flex flex-col gap-4">
        <Field
          id="term-label"
          name="label"
          label={t.custom.label}
          required
          maxLength={80}
          autoComplete="off"
          placeholder={t.custom.placeholder}
          defaultValue={term?.label ?? defaultLabel}
          error={errors.label}
        />
        <TextareaField
          id="term-text"
          name="text"
          label={t.custom.value}
          required
          rows={3}
          maxLength={1000}
          defaultValue={term?.text}
          error={errors.text}
        />
      </div>
      {missing > 0 && (
        <FormMessage kind="error">{t.errors.missingCount(missing)}</FormMessage>
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={term ? t.custom.save : t.custom.submit}
        onCancel={onDone}
      />
      {term && (
        <div className="self-start">
          <ConfirmButton
            label={t.custom.remove}
            variant="outline"
            title={t.custom.removeTitle(term.label)}
            body={t.custom.removeBody}
            confirmLabel={t.custom.removeConfirm}
            pendingLabel={t.custom.removing}
            done={t.custom.removed}
            run={async () => {
              const result = await setDealTerm({
                dealId,
                key: term.key,
                state: "to_define",
                value: null,
              });
              if (result.ok) onDone();
              return result;
            }}
          />
        </div>
      )}
    </form>
  );
}
