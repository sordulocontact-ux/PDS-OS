"use client";

import { FormHeadAmount, FormHeadTitle } from "@/components/ui/form-head";
import { clientInvoices } from "@/lib/i18n/fr/client-invoices";
import { treasury } from "@/lib/i18n/fr/treasury";

const fr = { clientInvoices, treasury };

/**
 * The head of an income's form, as its sheet's: what it is, then the amount
 * awaited TTC large, its HT under it once the VAT is known (« Soit 8 400 €
 * HT »). The facts follow in rows.
 */
export function IncomeFormHead({
  label,
  amount,
  ht,
  labelError,
  amountError,
  onLabel,
  onAmount,
}: {
  label: string;
  amount: string;
  // The HT line, said when the VAT is known.
  ht?: string;
  labelError?: string;
  amountError?: string;
  onLabel: (label: string) => void;
  onAmount: (amount: string) => void;
}) {
  const t = fr.treasury.incomeForm;
  const f = fr.clientInvoices.fields;
  return (
    <div className="flex flex-col gap-2">
      <FormHeadTitle
        name="income-label"
        label={t.label}
        aria-required
        maxLength={200}
        value={label}
        error={labelError}
        onChange={(e) => onLabel(e.target.value)}
      />
      <FormHeadAmount
        id="income-amount"
        name="income-amount"
        label={t.amount}
        unit={f.amountUnit}
        aria-required
        value={amount}
        error={amountError}
        hint={ht}
        onChange={(e) => onAmount(e.target.value)}
      />
    </div>
  );
}
