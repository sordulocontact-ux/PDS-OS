// « Préparer un call » of a deal (BIZ 6): its agenda, written by the code
// from the deal — every term still empty (no « Où en est le deal » point:
// the page says it, Sacha 15/12/2026; no state of a term since that day,
// a term is written or empty).
// Client-safe.

import type { AgendaItem } from "@/lib/calls/first-call-agenda";
import { DEAL_TERMS, isWritten, type DealTerm } from "@/lib/deals/terms";
import { dealCalls } from "@/lib/i18n/fr/deal-calls";
import { deals } from "@/lib/i18n/fr/deals";

const fr = { dealCalls, deals };

/** The points to negotiate: the terms still empty, in their order. */
export function termsToNegotiate(terms: DealTerm[]): DealTerm[] {
  return terms.filter((term) => !isWritten(term));
}

/** The call's agenda: one point per term to negotiate. */
export function dealCallAgenda(terms: DealTerm[]): AgendaItem[] {
  // A term with nothing said yet is the point alone: no « À définir »
  // under it, the call is there for that (Sacha 20/11/2026).
  return termsToNegotiate(terms).map((term) => ({
    topic: fr.deals.terms.labels[term.key] ?? term.key,
    minutes: 5,
  }));
}

/** The agenda as the call's dialog shows it, one line a point. */
export function dealCallTopics(terms: DealTerm[]): string[] {
  return dealCallAgenda(terms).map((item) =>
    [item.topic, ...(item.questions ?? [])].join(" · "),
  );
}

/** A participation's deal does not exist yet: its terms all to define. */
export const blankDealTerms = (): DealTerm[] =>
  DEAL_TERMS.music.map((term) => ({
    key: term.key,
    format: term.format,
    value: null,
    state: "to_define",
    changedBy: null,
    changedAt: null,
  }));

/** The call's default title: « Call · Nadia · Titre 2 ». */
export const dealCallTitle = (name: string) => fr.dealCalls.prepare.title(name);
