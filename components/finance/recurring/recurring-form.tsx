"use client";

import { useEffect, useRef } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { SpendFormHead } from "@/components/budget/spend-form-head";
import { SupplierField } from "@/components/budget/supplier-field";
import { VatField } from "@/components/budget/vat-field";
import {
  OFF,
  draftOfValues,
  initialOfDraft,
  useRecurringForm,
  type RecurringInitial,
} from "@/components/finance/recurring/use-recurring-form";
import { OptionSelect } from "@/components/framing/option-select";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRow, FormRowInput, FormRows } from "@/components/ui/form-row";
import { SearchSelect } from "@/components/ui/search-select";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { SpendDraft } from "@/lib/budget/spend-draft";
import {
  isRecurringFrequency,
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
 * 17/11/2026): label, amount HT and VAT, budget (a cost center; « Hors
 * budget » only shown for a charge already there, to range it in a budget:
 * Ibé, 30/11/2026), supplier, frequency, first due day, last day, and whether it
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
    useRecurringForm(
      charge,
      draft ? initialOfDraft(draft, initial) : initial,
      budgets.length,
    );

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

  // « Hors budget » stays an option only for a charge already off budget,
  // shown so that its budget can be chosen; a new one never goes there.
  const wasOffBudget = charge?.target.kind === "off_budget";
  const envelopes = {
    "": budgets.length === 0 ? t.envelopeEmpty : t.envelopePlaceholder,
    ...(wasOffBudget ? { [OFF]: t.offBudget } : {}),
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
    <form ref={root} noValidate onSubmit={send} className="flex flex-col gap-6">
      {/* As a one-off spend's form and the charge's sheet (Sacha
          30/11/2026): what it is and its amount on top, its facts in rows. */}
      <SpendFormHead
        label={v.label}
        amount={v.amount}
        labelError={shown.label}
        amountError={shown.amount}
        onLabel={(label) => set({ label })}
        onAmount={(amount) => set({ amount })}
      />
      <FormRows>
        <FormRow label={t.frequency} htmlFor="recurring-frequency" required>
          <OptionSelect
            id="recurring-frequency"
            required
            fill
            label={t.frequency}
            options={fr.financeRecurring.frequencies}
            value={v.frequency}
            onChange={(frequency) =>
              isRecurringFrequency(frequency) && set({ frequency })
            }
          />
        </FormRow>
        <FormRowInput
          id="firstOn"
          name="firstOn"
          type="date"
          label={t.firstOn}
          required
          value={v.firstOn}
          error={shown.firstOn}
          onChange={(e) => set({ firstOn: e.target.value })}
        />
        <FormRowInput
          id="endsOn"
          name="endsOn"
          type="date"
          label={t.endsOn}
          value={v.endsOn}
          error={shown.endsOn}
          onChange={(e) => set({ endsOn: e.target.value })}
        />
        <FormRow
          label={t.envelope}
          htmlFor="recurring-envelope"
          required
          error={shown.envelope}
          errorId="recurring-envelope-error"
          hint={
            v.envelope === OFF ? (
              <span className="text-[color:var(--tone-warning-fg)]">
                {t.offBudgetHint}
              </span>
            ) : undefined
          }
        >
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
            describedBy={
              shown.envelope ? "recurring-envelope-error" : undefined
            }
            fill
          />
        </FormRow>
        <VatField
          id="recurring-vat"
          value={v.vat}
          amountCents={cents}
          onChange={(vat) => set({ vat })}
        />
        <SupplierField
          contactId={v.supplierContactId}
          name={v.supplierName}
          onChange={({ contactId, name }) =>
            set({ supplierContactId: contactId, supplierName: name })
          }
        />
        <FormRow label={fr.financeRecurring.sheet.payment}>
          <SegmentedControl
            aria-label={fr.financeRecurring.sheet.payment}
            className="self-start"
            options={[
              { value: "manual", label: t.paymentChoices.manual },
              { value: "auto", label: t.paymentChoices.auto },
            ]}
            value={v.autopaid ? "auto" : "manual"}
            onChange={(choice) =>
              choice && set({ autopaid: choice === "auto" })
            }
          />
        </FormRow>
      </FormRows>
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
