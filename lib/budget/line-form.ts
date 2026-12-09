// What the form of a spend starts with and what it still misses (BUD 1,
// BUD 4). Client-safe, pure code.

import {
  centsToInput,
  type BudgetFamily,
  type BudgetStatus,
  type BudgetTarget,
} from "@/lib/budget/types";
import type { ReceiptDocReading } from "@/lib/finance/document-reading";
import { budget } from "@/lib/i18n/fr/budget";
import { parseEurosToCents } from "@/lib/projects/schemas";

/** What a new line starts with: a draft of PO, a quick entry (« déjà
 * payée »). Every value optional. */
export type BudgetLineInitial = Partial<{
  label: string;
  amount: string;
  status: BudgetStatus | null;
  family: BudgetFamily | null;
  note: string;
  spentOn: string;
  // PO's spend drafts: the supplier said and the due day (« AAAA-MM-JJ »).
  supplierName: string;
  dueOn: string;
  // The document dropped first (`initialFromReading`): the VAT rate in basis
  // points as text, the supplier picked in the Réseau.
  vat: string;
  supplierContactId: string;
}>;

/**
 * What a new spend starts with once a document was read (« Facture à
 * gauche »): the supplier as its label, the amount HT, the VAT rate, the
 * supplier (the Réseau's contact when one was found, else the name), the
 * day, « Facturé » for an invoice. Over `base` (what the opener knew: a
 * day of the Planning, « déjà payée »): what was read wins, what was not
 * read leaves `base` alone. The values were checked by code on the server.
 */
export function initialFromReading(
  reading: ReceiptDocReading | null,
  base: BudgetLineInitial = {},
): BudgetLineInitial {
  if (!reading) return base;
  const label = reading.label ?? reading.supplierName;
  return {
    ...base,
    ...(label ? { label } : {}),
    ...(reading.htCents !== null
      ? { amount: centsToInput(reading.htCents) }
      : {}),
    ...(reading.vatBp !== null ? { vat: String(reading.vatBp) } : {}),
    ...(reading.supplierContactId
      ? { supplierContactId: reading.supplierContactId }
      : reading.supplierName
        ? { supplierName: reading.supplierName }
        : {}),
    ...(reading.issuedOn ? { spentOn: reading.issuedOn } : {}),
    ...(reading.isInvoice ? { status: "invoiced" as const } : {}),
  };
}

/** Each field still missing, with why (CLAUDE.md, « Formulaires »). */
export function lineFormErrors(input: {
  amount: string;
  label: string;
  spentOn: string;
  family: string;
  familyDetail: string;
  target: BudgetTarget | null;
}) {
  const t = budget.form;
  const cents = parseEurosToCents(input.amount);
  return {
    amount: cents === null || cents === undefined ? t.invalidAmount : undefined,
    label: input.label.trim() ? undefined : t.labelMissing,
    detail:
      input.family === "other" && !input.familyDetail.trim()
        ? t.familyDetailRequired
        : undefined,
    spentOn: input.spentOn ? undefined : t.spentOnMissing,
    target: input.target ? undefined : t.targetMissing,
  };
}
