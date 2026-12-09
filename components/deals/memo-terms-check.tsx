import { ObjectiveCheckLine } from "@/components/deals/objective-check-line";
import { TermValueView } from "@/components/deals/term-value";
import type { MemoTerm } from "@/lib/deals/memos";
import type { DealObjective } from "@/lib/deals/objective";
import { checkAgainstObjective } from "@/lib/deals/objective-check";
import { termLabel } from "@/lib/deals/term-format";

/**
 * The terms of a deal memo written in PDS OS (proto « Parcours d'un deal »
 * v5, `memoRead`): one line a term, its label in grey and its value (a split
 * one line a party), read in « Maintenant » before the direction validates
 * it — then, `objective` given, whether each term it sets is within it —
 * and on the memo's card. No frame of its own: its card is the frame.
 */
export function MemoTermsCheck({
  terms,
  objective = null,
}: {
  terms: MemoTerm[];
  objective?: DealObjective | null;
}) {
  if (terms.length === 0) return null;
  return (
    // One row a term, split by a hairline (Sacha 02/12/2026: « je veux des
    // traits de séparation »).
    <dl className="flex flex-col divide-y divide-[color:var(--border-hairline)] text-body-sm">
      {terms.map((term) => {
        const check = objective && checkAgainstObjective(term, objective);
        return (
          <div
            key={term.key}
            className="grid grid-cols-1 gap-x-4 gap-y-0.5 py-2.5 first:pt-0 last:pb-0 sm:grid-cols-[minmax(8.5rem,13rem)_minmax(0,1fr)]"
          >
            <dt className="text-[color:var(--text-secondary)]">
              {termLabel(term)}
            </dt>
            <dd className="flex min-w-0 flex-col gap-1 font-medium break-words">
              <TermValueView format={term.format} value={term.value} />
              {check && <ObjectiveCheckLine check={check} />}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
