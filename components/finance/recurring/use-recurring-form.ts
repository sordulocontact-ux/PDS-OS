"use client";

import { useState } from "react";

import { centsToInput } from "@/lib/budget/types";
import type {
  RecurringCharge,
  RecurringFrequency,
} from "@/lib/finance/recurring";
import type { RecurringChargeInput } from "@/lib/finance/recurring-actions";
import { financeRecurring } from "@/lib/i18n/fr/finance-recurring";
import { todayInParis } from "@/lib/insights/dates";
import { parseEurosToCents } from "@/lib/projects/schemas";

// « Hors budget » in the envelope list (a cost center's id is a uuid).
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

const vatText = (bp: number | null | undefined) =>
  bp === null ? "" : String(bp ?? 2000);

/**
 * The values of the recurring charge's form, what each still misses (shown
 * only after a first try, CLAUDE.md « Formulaires ») and the input the
 * action takes. A new charge starts at 20 % VAT, « Chaque mois », today.
 */
export function useRecurringForm(
  charge: RecurringCharge | null,
  initial?: RecurringInitial,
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
      : (initial?.envelope ?? ""),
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
    envelope: v.envelope ? undefined : t.envelopeMissing,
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
