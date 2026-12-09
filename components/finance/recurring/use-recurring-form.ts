"use client";

import { useState } from "react";

import type { SpendDraft } from "@/lib/budget/spend-draft";
import { centsToInput } from "@/lib/budget/types";
import type {
  RecurringCharge,
  RecurringFrequency,
} from "@/lib/finance/recurring";
import type { RecurringChargeInput } from "@/lib/finance/recurring-actions";
import { financeRecurring } from "@/lib/i18n/fr/finance-recurring";
import { todayInParis } from "@/lib/insights/dates";
import { parseEurosToCents } from "@/lib/projects/schemas";

// « Hors budget » in the envelope list (a cost center's id is a uuid): only
// for a charge already off budget, which is read and ranged in a budget. A new
// charge never goes there (Ibé, 30/11/2026).
export const OFF = "off";

/** What a new charge starts with (PO, a link): every value optional. */
export type RecurringInitial = Partial<{
  label: string;
  amount: string;
  vatBp: number | null;
  envelope: string;
  supplierContactId: string;
  supplierName: string;
  frequency: RecurringFrequency;
  firstOn: string;
  endsOn: string;
  autopaid: boolean;
}>;

const COST_CENTER = "cost_center:";

/** What a recurring charge starts with when the reader switches to it from
 * a one-off spend: the shared fields, and the budget if a charge can go
 * there (a cost center, not a project or an artist). */
export function initialOfDraft(
  draft: SpendDraft,
  base?: RecurringInitial,
): RecurringInitial {
  const envelope = draft.targetKey.startsWith(COST_CENTER)
    ? draft.targetKey.slice(COST_CENTER.length)
    : "";
  return {
    ...base,
    label: draft.label,
    amount: draft.amount,
    vatBp: draft.vat === "" ? null : Number(draft.vat),
    envelope,
    supplierContactId: draft.supplierContactId,
    supplierName: draft.supplierName,
  };
}

/** The other way: what a one-off spend takes over. */
export function draftOfValues(v: {
  label: string;
  amount: string;
  vat: string;
  envelope: string;
  supplierContactId: string;
  supplierName: string;
}): SpendDraft {
  return {
    label: v.label,
    amount: v.amount,
    vat: v.vat,
    supplierContactId: v.supplierContactId,
    supplierName: v.supplierName,
    targetKey:
      v.envelope && v.envelope !== OFF ? `${COST_CENTER}${v.envelope}` : "",
  };
}

const vatText = (bp: number | null | undefined) =>
  bp === null ? "" : String(bp ?? 2000);

/**
 * The values of the recurring charge's form, what each still misses (shown
 * only after a first try, CLAUDE.md « Formulaires ») and the input the
 * action takes. A new charge starts at 20 % VAT, « Chaque mois », today.
 * `budgetCount`: the budgets a charge can go on, to say when there is none
 * yet.
 */
export function useRecurringForm(
  charge: RecurringCharge | null,
  initial?: RecurringInitial,
  budgetCount = 1,
) {
  const t = financeRecurring.form;
  const [v, setV] = useState(() => ({
    label: charge?.label ?? initial?.label ?? "",
    amount: charge ? centsToInput(charge.cents) : (initial?.amount ?? ""),
    vat: vatText(charge ? charge.vatBp : initial?.vatBp),
    envelope: charge
      ? charge.target.kind === "cost_center"
        ? charge.target.id
        : OFF
      : initial?.envelope && initial.envelope !== OFF
        ? initial.envelope
        : "",
    supplierContactId:
      charge?.supplierContactId ?? initial?.supplierContactId ?? "",
    supplierName: charge?.supplierContactId
      ? ""
      : (charge?.supplier ?? initial?.supplierName ?? ""),
    frequency: (charge?.frequency ??
      initial?.frequency ??
      "monthly") as RecurringFrequency,
    firstOn: charge?.firstOn ?? initial?.firstOn ?? todayInParis(),
    endsOn: charge?.endsOn ?? initial?.endsOn ?? "",
    autopaid: charge?.autopaid ?? initial?.autopaid ?? false,
  }));
  const [tried, setTried] = useState(false);
  const set = (patch: Partial<typeof v>) =>
    setV((cur) => ({ ...cur, ...patch }));

  const cents = parseEurosToCents(v.amount) ?? null;
  const errors = {
    label: v.label.trim() ? undefined : t.labelMissing,
    amount: cents && cents > 0 ? undefined : t.amountInvalid,
    envelope: v.envelope
      ? undefined
      : budgetCount === 0
        ? t.envelopeNoBudget
        : t.envelopeMissing,
    firstOn: v.firstOn ? undefined : t.firstOnMissing,
    endsOn:
      v.endsOn && v.firstOn && v.endsOn < v.firstOn
        ? t.endsBeforeFirst
        : undefined,
  };
  const missing = Object.values(errors).filter(Boolean).length;
  const shown: Partial<typeof errors> = tried ? errors : {};

  function toInput(): RecurringChargeInput {
    return {
      label: v.label,
      amount: v.amount,
      vatBp: v.vat === "" ? null : Number(v.vat),
      target:
        v.envelope === OFF
          ? { kind: "off_budget" }
          : { kind: "cost_center", id: v.envelope },
      supplierContactId: v.supplierContactId,
      supplierName: v.supplierName,
      frequency: v.frequency,
      firstOn: v.firstOn,
      endsOn: v.endsOn,
      autopaid: v.autopaid,
    };
  }

  return { v, set, cents, shown, missing, tried, setTried, toInput };
}
