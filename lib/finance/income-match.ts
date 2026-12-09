// The expected incomes a client invoice just read may be (ticket « Facture à
// gauche », 02/12/2026: « une facture qui correspond à une entrée attendue
// le dit »): still awaited, not invoiced yet, from the same client and/or for
// an amount close to the invoice's. Scored by code, never by the model; a
// person picks one, or none. Client-safe, pure code.

import type {
  IncomeMatch,
  InvoiceReading,
} from "@/lib/finance/document-reading";
import { isOpen, remainingCents, type Income } from "@/lib/finance/money-in";
import { days, sameParty } from "@/lib/finance/reconcile";

// With the client, an amount this close to the planned one adds weight.
const CLOSE = 0.1;

export function incomeMatches(
  reading: Pick<
    InvoiceReading,
    "contactId" | "payerName" | "ttcCents" | "invoicedOn"
  >,
  incomes: Income[],
): IncomeMatch[] {
  return incomes
    .filter((income) => isOpen(income) && !income.invoiceNumber)
    .flatMap((income) => {
      // Two different contacts of the Réseau: another client's income.
      if (
        reading.contactId &&
        income.contactId &&
        income.contactId !== reading.contactId
      )
        return [];
      const sameClient =
        (reading.contactId && income.contactId === reading.contactId) ||
        sameParty(reading.payerName, income.payer);
      // A client read and another one awaited: never the same money, even
      // for a close amount (a Deezer invoice is not Éditions Rivage's
      // advance, 02/12/2026).
      if (!sameClient && reading.payerName && income.payer) return [];
      let score = 0;
      if (sameClient) score += 40;
      if (reading.ttcCents !== null && income.cents > 0) {
        const gap = Math.min(
          Math.abs(reading.ttcCents - income.cents),
          Math.abs(reading.ttcCents - remainingCents(income)),
        );
        if (gap === 0) score += 50;
        else if (gap <= income.cents * CLOSE) score += 25;
      }
      // The same client, or the exact amount: a close amount alone is no match.
      if (score < 40) return [];
      const gapDays = reading.invoicedOn
        ? days(reading.invoicedOn, income.expectedOn)
        : 0;
      return [{ income, score, gapDays }];
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.gapDays - b.gapDays ||
        a.income.expectedOn.localeCompare(b.income.expectedOn),
    )
    .slice(0, 3)
    .map(({ income }) => ({
      incomeId: income.id,
      label: income.label,
      cents: income.cents,
      expectedOn: income.expectedOn,
    }));
}
