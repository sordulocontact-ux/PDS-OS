"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState, type FormEvent } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { DialogButton } from "@/components/ui/dialog-button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormMore } from "@/components/ui/form-more";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { RecordFormHead } from "@/components/production/record-form-head";
import { productionQuotes } from "@/lib/i18n/fr/production-quotes";
import { addQuote } from "@/lib/production/quotes/actions";

const fr = { productionQuotes };

const t = fr.productionQuotes;

/** « Ajouter un devis »: a rental company's quote, or the production
 * company's received by e-mail. It starts « À vérifier ». */
export function AddQuoteButton({
  projectId,
  sheetId,
  label = t.add,
}: {
  projectId: string;
  sheetId: string;
  // « Déposer le devis à sa place » in the company's waiting card.
  label?: string;
}) {
  return (
    <DialogButton label={label} icon={IconPlus} title={t.addTitle}>
      {(close) => (
        <AddQuoteForm projectId={projectId} sheetId={sheetId} onDone={close} />
      )}
    </DialogButton>
  );
}

function AddQuoteForm({
  projectId,
  sheetId,
  onDone,
}: {
  projectId: string;
  sheetId: string;
  onDone: () => void;
}) {
  const [errors, setErrors] = useState<{
    label?: string;
    amount?: string;
    url?: string;
  }>({});
  const { pending, error, run } = useWriteSubmit(onDone, t.added);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (k: string) => String(data.get(k) ?? "").trim();
    const next = {
      label: value("label") ? undefined : t.errors.label,
      amount: value("amount") ? undefined : t.errors.amount,
      url:
        !value("url") || /^https:\/\/\S+$/.test(value("url"))
          ? undefined
          : t.errors.url,
    };
    setErrors(next);
    const first = (["label", "amount", "url"] as const).find((k) => next[k]);
    if (first) {
      form.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus();
      return;
    }
    run(() =>
      addQuote({
        projectId,
        sheetId,
        label: value("label"),
        amount: value("amount"),
        loc: value("loc"),
        deliveryOn: value("deliveryOn"),
        url: value("url"),
        note: value("note"),
      }),
    );
  }
  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={submit}>
      <RecordFormHead
        idPrefix="quote"
        nameLabel={t.fields.label}
        nameError={errors.label}
        amountName="amount"
        amountLabel={t.fields.amount}
        amountError={errors.amount}
        requiredAmount
      />
      <FormRows>
        <Field name="loc" label={t.fields.loc} inputMode="decimal" suffix="€" />
        <Field name="deliveryOn" label={t.fields.delivery} type="date" />
        <FormMore
          items={[
            {
              key: "url",
              label: t.fields.url,
              content: (
                <Field
                  name="url"
                  label={t.fields.url}
                  hint={t.fields.urlHint}
                  type="url"
                  inputMode="url"
                  placeholder="https://"
                  error={errors.url}
                />
              ),
            },
            {
              key: "note",
              label: t.fields.note,
              content: (
                <TextareaField
                  name="note"
                  label={t.fields.note}
                  rows={2}
                  maxLength={1000}
                />
              ),
            },
          ]}
        />
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.add}
        onCancel={onDone}
      />
    </form>
  );
}
