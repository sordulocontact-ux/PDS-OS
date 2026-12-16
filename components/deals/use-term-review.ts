"use client";

import { useState } from "react";

import { useTermsFlow, type TermsFlow } from "@/components/deals/terms-flow";
import type { ProposalDecision } from "@/components/deals/term-proposal-actions";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";

export type Decision = ProposalDecision | "edit";

/**
 * The guided review of the terms PO read: where one is in the cards, what
 * each decision was — « Confirmer », « Écarter » and a term saved in its
 * form, each recorded when its write succeeded. Deciding moves on to the
 * next card; the last one ends the review, back on the page with what it
 * did said above the groups and the terms changed outlined (proto
 * docs/protos/negociation-deal.html, v2).
 */
export function useTermReview(flow: TermsFlow) {
  const flows = useTermsFlow();
  const keys = flow.keys;
  const [i, setI] = useState(0);
  const [records, setRecords] = useState<Record<string, Decision>>({});
  const key = keys[i];

  const finish = (from: Record<string, Decision> = records) => {
    const all = keys.map((k) => from[k] ?? null);
    const confirmed = all.filter((d) => d === "ok" || d === "edit").length;
    flows?.finish(
      dealNegotiation.review.banner(
        confirmed,
        all.filter((d) => d === "drop").length,
        all.filter((d) => d === null).length,
      ),
      keys.filter((k) => from[k] === "ok" || from[k] === "edit"),
    );
  };
  const next = (from?: Record<string, Decision>) =>
    i < keys.length - 1 ? setI(i + 1) : finish(from);

  return {
    key,
    i,
    n: keys.length,
    decision: records[key] ?? null,
    segments: keys.map((k) => ({ key: k, done: records[k] !== undefined })),
    go: (k: string) => setI(Math.max(0, keys.indexOf(k))),
    previous: () => setI(Math.max(0, i - 1)),
    next: () => next(),
    decided: (decision: Decision) => {
      const from = { ...records, [key]: decision };
      setRecords(from);
      next(from);
    },
  };
}
