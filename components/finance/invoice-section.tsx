"use client";

import { Field } from "@/components/auth/field";
import { FinanceFileField } from "@/components/finance/finance-file-field";
import { FormRows } from "@/components/ui/form-row";
import type { FinanceFile } from "@/lib/finance/money-in";
import { clientInvoices } from "@/lib/i18n/fr/client-invoices";
import { treasury } from "@/lib/i18n/fr/treasury";

const fr = { clientInvoices, treasury };

export type InvoiceDays = {
  invoiceNumber: string;
  invoicedOn: string;
  dueOn: string;
  sentOn: string;
};

/**
 * The invoice of an income as rows of its form (the sheet's « Facture »,
 * « Émise le », « Envoyée le »): number, days, PDF. No box: the rows wait
 * behind « + Facture » until the income has one (IncomeForm).
 */
export function InvoiceSection({
  value,
  errors,
  onChange,
  keptFile,
  file,
  hideFile = false,
  onFile,
  onRemoveKept,
}: {
  value: InvoiceDays;
  errors: Partial<Record<keyof InvoiceDays, string>>;
  onChange: (patch: Partial<InvoiceDays>) => void;
  keptFile: FinanceFile | null;
  file: File | null;
  // The invoice is shown beside the form: its file is not a field.
  hideFile?: boolean;
  onFile: (file: File) => void;
  onRemoveKept: () => void;
}) {
  const t = fr.treasury.incomeForm;
  const f = fr.clientInvoices.fields;
  return (
    <FormRows>
      <Field
        name="income-invoice-number"
        label={t.invoiceNumber}
        maxLength={100}
        autoComplete="off"
        value={value.invoiceNumber}
        error={errors.invoiceNumber}
        onChange={(e) => onChange({ invoiceNumber: e.target.value })}
      />
      <Field
        name="income-invoiced-on"
        type="date"
        label={t.invoicedOn}
        value={value.invoicedOn}
        error={errors.invoicedOn}
        onChange={(e) => onChange({ invoicedOn: e.target.value })}
      />
      <Field
        name="income-sent-on"
        type="date"
        label={f.sentOn}
        min={value.invoicedOn || undefined}
        value={value.sentOn}
        error={errors.sentOn}
        onChange={(e) => onChange({ sentOn: e.target.value })}
      />
      <Field
        name="income-due-on"
        type="date"
        label={t.dueOn}
        min={value.invoicedOn || undefined}
        value={value.dueOn}
        error={errors.dueOn}
        onChange={(e) => onChange({ dueOn: e.target.value })}
      />
      {!hideFile && (
        <FinanceFileField
          id="income-file"
          label={f.file}
          kept={keptFile}
          file={file}
          onFile={onFile}
          onRemoveKept={onRemoveKept}
        />
      )}
    </FormRows>
  );
}
