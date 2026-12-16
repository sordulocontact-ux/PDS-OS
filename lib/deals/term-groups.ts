// The section « Négociation » of a deal in three counted groups (proto
// docs/protos/negociation-deal.html, v1 « Où on en est »): what PO read in
// a call and a person has to check, what is agreed, what is still to define.
// Counted and sorted by the code, never by PO (CLAUDE.md, rule 6).
// Client-safe.

import type { DealCallProposal } from "@/lib/deals/call-queries";
import type { DealObjective } from "@/lib/deals/objective";
import { checkAgainstObjective } from "@/lib/deals/objective-check";
import type { DealTerm } from "@/lib/deals/terms";

/** A term PO read in a call, still to check. */
export type TermProposal = Extract<DealCallProposal, { kind: "term" }>;

/** A term PO read, with the reading. */
export type TermReading = { term: DealTerm; proposal: TermProposal };

export type TermGroups = {
  // PO's readings, in the order of the configured terms.
  check: TermReading[];
  // Written terms (and the ones a person added).
  done: DealTerm[];
  // Empty and not read: the slots.
  todo: DealTerm[];
};

/**
 * The terms in their group. A term read twice (two calls) counts once, the
 * latest reading; a term PO read is « À vérifier » whatever it held before.
 * `writtenOnly` (a past stage, the accord validated): only what was
 * negotiated, no slot left to fill.
 */
export function groupTerms(
  terms: DealTerm[],
  proposals: TermProposal[],
  writtenOnly = false,
): TermGroups {
  const read = new Map(proposals.map((p) => [p.termKey, p]));
  const check: TermReading[] = [];
  const done: DealTerm[] = [];
  const todo: DealTerm[] = [];
  for (const term of terms) {
    const proposal = read.get(term.key);
    if (proposal) check.push({ term, proposal });
    else if (term.state !== "to_define") done.push(term);
    else if (!writtenOnly) todo.push(term);
  }
  return { check, done, todo };
}

/** The numbers of the groups, for « Maintenant ». */
export function termCounts(terms: DealTerm[], proposals: TermProposal[]) {
  const g = groupTerms(terms, proposals);
  return { check: g.check.length, done: g.done.length, todo: g.todo.length };
}

/** How many agreed terms are out of the validated objective. */
export function outsideCount(
  done: DealTerm[],
  objective: DealObjective | null,
): number {
  return done.filter(
    (term) => checkAgainstObjective(term, objective)?.within === false,
  ).length;
}
