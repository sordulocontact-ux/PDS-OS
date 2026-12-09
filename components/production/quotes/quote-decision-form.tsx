"use client";

import { DecisionPanel } from "@/components/ui/decision-panel";
import { productionQuotes } from "@/lib/i18n/fr/production-quotes";
import {
  decideQuote,
  requestQuoteChanges,
} from "@/lib/production/quotes/actions";

const fr = { productionQuotes };

const t = fr.productionQuotes.decide;

/** The budget validation decides the quote read above (proto quoteDoc):
 * « Valider le devis », « Demander une révision » (reason in a modal) and,
 * rarer, « Refuser » in the « ⋯ » (`DecisionPanel`). */
export function QuoteDecisionForm({
  projectId,
  quoteId,
  number,
}: {
  projectId: string;
  quoteId: string;
  number: number;
}) {
  return (
    <DecisionPanel
      reasonInDialog
      id={`quote-${quoteId}`}
      title={null}
      commentLabel={t.comment}
      commentHint={t.commentHint}
      outcomes={[
        { kind: "approve", label: t.approve },
        { kind: "request_changes", label: t.changes },
        { kind: "refuse", label: t.reject },
      ]}
      onDecide={(kind, comment) =>
        kind === "request_changes"
          ? requestQuoteChanges({ projectId, quoteId, number, comment })
          : decideQuote({
              projectId,
              quoteId,
              number,
              approve: kind === "approve",
              reason: kind === "approve" ? "" : comment,
            })
      }
    />
  );
}
