"use client";

import { useEffect, useRef } from "react";

import { Field } from "@/components/auth/field";
import { FieldError, FormMessage } from "@/components/auth/form-message";
import { SupplierField } from "@/components/budget/supplier-field";
import { VatField } from "@/components/budget/vat-field";
import {
  OFF,
  draftOfValues,
  initialOfDraft,
  useRecurringForm,
  type RecurringInitial,
} from "@/components/finance/recurring/use-recurring-form";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { ChipChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { Label } from "@/components/ui/label";
import { SearchSelect } from "@/components/ui/search-select";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { SpendDraft } from "@/lib/budget/spend-draft";
import {
  RECURRING_FREQUENCIES,
  type RecurringCharge,
} from "@/lib/finance/recurring";
import {
  createRecurringCharge,
  updateRecurringCharge,
} from "@/lib/finance/recurring-actions";
import { financeRecurring } from "@/lib/i18n/fr/finance-recurring";

export type { RecurringInitial };

/** A budget a charge can go on: a cost center. */
export type RecurringBudget = { id: string; name: string };

const fr = { financeRecurring };

/**
 * The one form of a recurring charge, to create it or change it (Ibé,
 * 17/11/2026): label, amount HT and VAT, budget (a cost center or « Hors
 * budget »), supplier, frequency, first due day, last day, and whether it
 * is debited on its own. Missing fields turn red at the first try only.
 * `initial`: a new charge already filled; `charge`: the one changed;
 * `draft` / `onDraft`: the fields shared with a one-off spend, taken over
 * and handed back as they are typed (« Ajouter une dépense » keeps them
 * when the reader switches).
 */
export function RecurringForm({
  charge,
  initial,
  draft,
  onDraft,
  budgets,
  onDone,
  onCancel = onDone,
}: {
  charge: RecurringCharge | null;
  initial?: RecurringInitial;
  draft?: SpendDraft;
  onDraft?: (draft: SpendDraft) => void;
  // The Finance's cost centers, not archived.
  budgets: RecurringBudget[];
  onDone: () => void;
  onCancel?: () => void;
}) {
  const t = fr.financeRecurring.form;
  const done = fr.financeRecurring.done;
  const root = useRef<HTMLFormElement>(null);
  const submit = useWriteSubmit(onDone, done.created);
  const { v, set, cents, shown, missing, tried, setTried, toInput } =
    useRecurringForm(charge, draft ? initialOfDraft(draft, initial) : initial);

  useEffect(() => {
    onDraft?.(
      draftOfValues({
        label: v.label,
        amount: v.amount,
        vat: v.vat,
        envelope: v.envelope,
        supplierContactId: v.supplierContactId,
        supplierName: v.supplierName,
      }),
    );
  }, [
    onDraft,
    v.label,
    v.amount,
    v.vat,
    v.envelope,
    v.supplierContactId,
    v.supplierName,
  ]);

  const envelopes = {
    "": t.envelopePlaceholder,
    [OFF]: t.offBudget,
    ...Object.fromEntries(
      [...budgets]
        .sort((a, b) => a.name.localeCompare(b.name, "fr"))
        .map((x) => [x.id, x.name]),
    ),
  };

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTried(true);
    if (missing > 0) {
      requestAnimationFrame(() =>
        root.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus(),
      );
      return;
    }
    const input = toInput();
    submit.run(
      () =>
        charge
          ? updateRecurringCharge({ ...input, id: charge.id })
          : createRecurringCharge(input),
      charge ? done.changed : done.created,
    );
  }

  return (
    <form ref={root} noValidate onSubmit={send} className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          name="amount"
          label={t.amount}
          aria-required
          inputMode="decimal"
          autoComplete="off"
          value={v.amount}
          error={shown.amount}
          onChange={(e) => set({ amount: e.target.value })}
        />
        <VatField
          id="recurring-vat"
          value={v.vat}
          amountCents={cents}
          onChange={(vat) => set({ vat })}
        />
      </div>
      <Field
        name="label"
        label={t.label}
        aria-required
        maxLength={200}
        autoComplete="off"
        value={v.label}
        error={shown.label}
        onChange={(e) => set({ label: e.target.value })}
      />
      <div className="grid gap-1.5">
        <Label htmlFor="recurring-envelope" required>
          {t.envelope}
        </Label>
        <SearchSelect
          id="recurring-envelope"
          label={t.envelope}
          required
          options={envelopes}
          value={v.envelope}
          onChange={(envelope) => set({ envelope })}
          searchPlaceholder={t.envelopeSearch}
          emptyLabel={t.envelopeNone}
          invalid={Boolean(shown.envelope)}
          describedBy={shown.envelope ? "recurring-envelope-error" : undefined}
          fill
        />
        {shown.envelope && (
          <FieldError id="recurring-envelope-error">
            {shown.envelope}
          </FieldError>
        )}
      </div>
      <SupplierField
        contactId={v.supplierContactId}
        name={v.supplierName}
        onChange={({ contactId, name }) =>
          set({ supplierContactId: contactId, supplierName: name })
        }
      />
      <ChipChoice
        name="frequency"
        legend={t.frequency}
        required
        fill
        options={RECURRING_FREQUENCIES.map((value) => ({
          value,
          label: fr.financeRecurring.frequencies[value],
        }))}
        value={v.frequency}
        onChange={(frequency) => frequency && set({ frequency })}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          name="firstOn"
          type="date"
          label={t.firstOn}
          aria-required
          value={v.firstOn}
          error={shown.firstOn}
          onChange={(e) => set({ firstOn: e.target.value })}
        />
        <Field
          name="endsOn"
          type="date"
          label={t.endsOn}
          value={v.endsOn}
          error={shown.endsOn}
          onChange={(e) => set({ endsOn: e.target.value })}
        />
      </div>
      <CheckboxField
        name="autopaid"
        label={t.autopaid}
        checked={v.autopaid}
        onChange={(autopaid) => set({ autopaid })}
      />
      {tried && missing > 0 && (
        <FormMessage kind="error">{t.missingCount(missing)}</FormMessage>
      )}
      {submit.error && <FormMessage kind="error">{submit.error}</FormMessage>}
      <DialogFormActions
        pending={submit.pending}
        submitLabel={t.save}
        pendingLabel={t.saving}
        onCancel={onCancel}
      />
      {charge && (
        <p className="text-caption text-[color:var(--text-secondary)]">
          {t.editNote}
        </p>
      )}
    </form>
  );
}
