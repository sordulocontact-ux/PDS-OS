"use client";

import { ObjectiveCheckBadge } from "@/components/deals/objective-check-line";
import { ProposalSource } from "@/components/deals/proposal-source";
import { TermValueView } from "@/components/deals/term-value";
import { FactRowFrame } from "@/components/ui/fact-row-frame";
import { FactRows } from "@/components/ui/fact-row";
import type { DealObjective } from "@/lib/deals/objective";
import { checkAgainstObjective } from "@/lib/deals/objective-check";
import { termLabel } from "@/lib/deals/term-format";
import type { TermProposal } from "@/lib/deals/term-groups";
import { isWritten, type DealTerm } from "@/lib/deals/terms";

/** The agreed terms to read, one line each: its value, the words of the call
 * it was written from while it still says them, and whether it is out of the
 * objective. Nothing agreed, nothing shown. */
export function TermsRead({
  terms,
  sources,
  withCall,
  objective,
}: {
  terms: DealTerm[];
  // What a person confirmed, oldest first.
  sources: TermProposal[];
  withCall: boolean;
  objective: DealObjective | null;
}) {
  const written = terms.filter((term) => isWritten(term) && term.value);
  if (written.length === 0) return null;
  return (
    <FactRows>
      {written.map((term) => {
        const said = sources.findLast(
          (s) =>
            s.termKey === term.key &&
            JSON.stringify(s.value) === JSON.stringify(term.value),
        );
        const check = checkAgainstObjective(term, objective);
        return (
          <FactRowFrame
            key={term.key}
            label={termLabel(term)}
            value={
              term.value && (
                <TermValueView format={term.format} value={term.value} />
              )
            }
            sourceNode={
              said && <ProposalSource proposal={said} withCall={withCall} />
            }
            side={
              check && !check.within ? (
                <ObjectiveCheckBadge check={check} />
              ) : undefined
            }
          />
        );
      })}
    </FactRows>
  );
}
