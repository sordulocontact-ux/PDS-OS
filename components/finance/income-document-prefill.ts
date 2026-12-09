import type { InvoiceReading } from "@/lib/finance/document-reading";
import type { IncomeFormSource } from "@/lib/finance/treasury-actions";
import { clientInvoices } from "@/lib/i18n/fr/client-invoices";
import { amountInput, formatAmount } from "@/lib/utils/money";
import { formatDay } from "@/lib/utils/day";

const t = clientInvoices.document;

/** What the invoice dropped gives the income's form (a value not read is
 * absent: its field stays as the form would have it, empty or as the
 * income had it). The code checked each value against the document. */
export type IncomeDocumentValues = {
  label?: string;
  amount?: string;
  vat?: string;
  contactId?: string;
  payerName?: string;
  expectedOn?: string;
  invoiceNumber?: string;
  invoicedOn?: string;
  dueOn?: string;
};

/** The invoice beside the form: its file (joined on « Enregistrer »), what
 * was read from it and, for an income already expected, what it planned (the
 * form says the gap rather than replace it silently). */
export type IncomeDocument = {
  file: File;
  values: IncomeDocumentValues;
  planned: { cents: number; expectedOn: string } | null;
};

/**
 * The form's values from a reading. For a new income the invoice gives
 * everything it read, the awaited day being its due day, else the day it was
 * issued. For an expected income (« Saisir la facture ») it gives the amount,
 * VAT, number and days, and the due day for the awaited day; the label and
 * the client the income already has are kept.
 */
export function incomeDocumentValues(
  reading: InvoiceReading | null,
  income: IncomeFormSource | null,
): IncomeDocumentValues {
  if (!reading) return {};
  const values: IncomeDocumentValues = {};
  if (!income && reading.label) values.label = reading.label;
  if (reading.ttcCents !== null && reading.ttcCents > 0)
    values.amount = amountInput(reading.ttcCents);
  if (reading.vatBp !== null) values.vat = String(reading.vatBp);
  if (!income?.contactId && !income?.payer) {
    if (reading.contactId) values.contactId = reading.contactId;
    if (reading.payerName) values.payerName = reading.payerName;
  }
  if (reading.invoiceNumber) values.invoiceNumber = reading.invoiceNumber;
  if (reading.invoicedOn) values.invoicedOn = reading.invoicedOn;
  if (reading.dueOn) values.dueOn = reading.dueOn;
  const expectedOn = reading.dueOn ?? (income ? null : reading.invoicedOn);
  if (expectedOn) values.expectedOn = expectedOn;
  return values;
}

/** Under the amount and the awaited day: what was planned, when the invoice
 * (as typed now) says otherwise. */
export function incomeDocumentGaps(
  planned: IncomeDocument["planned"],
  typedCents: number | null | undefined,
  expectedOn: string,
): { amount?: string; expectedOn?: string } {
  if (!planned) return {};
  return {
    amount:
      typedCents && typedCents !== planned.cents
        ? t.planned(formatAmount(planned.cents, { ht: false }))
        : undefined,
    expectedOn:
      expectedOn && expectedOn !== planned.expectedOn
        ? t.plannedOn(formatDay(planned.expectedOn))
        : undefined,
  };
}
