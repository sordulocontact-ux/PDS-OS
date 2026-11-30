"use client";

import { Label } from "@/components/ui/label";
import { SearchSelect } from "@/components/ui/search-select";
import { budgetLineTtcCents } from "@/lib/budget/types";
import { VAT_RATES } from "@/lib/finance/money-in";
import { budget } from "@/lib/i18n/fr/budget";
import { clientInvoices } from "@/lib/i18n/fr/client-invoices";
import { formatAmount } from "@/lib/utils/money";

const fr = { budget, clientInvoices };

/**
 * The VAT rate of an amount typed HT (every spend form of Finance): the
 * rates, « Non précisée », and the TTC said under it when it is known.
 * `value`: the rate in basis points as text, "" = not given.
 */
export function VatField({
  id,
  value,
  amountCents,
  onChange,
}: {
  id: string;
  value: string;
  // The HT typed beside, to say the TTC.
  amountCents: number | null;
  onChange: (value: string) => void;
}) {
  const t = fr.budget.spendDetails;
  const f = fr.clientInvoices.fields;
  const vatBp = value === "" ? null : Number(value);
  const ttc =
    amountCents && amountCents > 0 && vatBp
      ? budgetLineTtcCents(amountCents, vatBp)
      : null;
  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor={id}>{f.vat}</Label>
      <SearchSelect
        id={id}
        label={f.vat}
        options={{
          ...Object.fromEntries(
            VAT_RATES.map((bp) => [String(bp), f.vatRate(bp)]),
          ),
          "": f.vatUnknown,
        }}
        value={value}
        onChange={onChange}
        searchPlaceholder={t.search}
        emptyLabel={t.noMatch}
        fill
      />
      {ttc !== null && (
        <p className="text-caption text-[color:var(--text-secondary)]">
          {t.ttc(formatAmount(ttc, { ht: false }))}
        </p>
      )}
    </div>
  );
}
