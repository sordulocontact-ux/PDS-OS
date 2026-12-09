"use client";

import { DecisionPanel } from "@/components/ui/decision-panel";
import { productionQuotes } from "@/lib/i18n/fr/production-quotes";
import {
  requestQuoteChanges,
  submitQuote,
} from "@/lib/production/quotes/actions";

const fr = { productionQuotes };

const t = fr.productionQuotes.check;

/**
 * « Vérifier le devis » (the line producer; Sacha, 07/12/2026: nothing to
 * tick, the quote is read as a document above): « Envoyer à <validator> »,
 * or « Demander une révision » with the reason the company reads, asked in
 * a modal after the click.
 */
export function QuoteCheckForm({
  projectId,
  quoteId,
  number,
  validatorName,
  companyName,
}: {
  projectId: string;
  quoteId: string;
  number: number;
  validatorName: string;
  companyName: string;
}) {
  return (
    <DecisionPanel
      reasonInDialog
      id={`quote-check-${quoteId}`}
      title={null}
      commentLabel={t.comment}
      commentHint={t.commentHint}
      commentRequired={t.commentRequired(companyName)}
      outcomes={[
        { kind: "approve", label: t.submit(validatorName) },
        { kind: "request_changes", label: t.changes },
      ]}
      onDecide={(kind, comment) =>
        kind === "approve"
          ? submitQuote({ projectId, quoteId, number, checks: [], note: "" })
          : requestQuoteChanges({ projectId, quoteId, number, comment })
      }
    />
  );
}
