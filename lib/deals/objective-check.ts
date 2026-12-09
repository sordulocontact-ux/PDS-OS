// A negotiated term against the deal's validated negotiation objective (proto
// « Parcours d'un deal », cmpOf): the master's share and the advance or fee
// only, the two figures the objective sets. Computed by the code, never by
// PO (CLAUDE.md, rule 6). Client-safe.

import type { DealObjective } from "@/lib/deals/objective";
import { pdsUnitsOf } from "@/lib/deals/term-shares";
import type { DealTerm, TermValue } from "@/lib/deals/terms";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";
import { formatShare } from "@/lib/legal/splits/shares";
import { formatAmount } from "@/lib/utils/money";

const t = dealObjective.check;

/** Within the objective, or out of it with what it asked. */
export type ObjectiveCheck = { within: boolean; label: string };

/** Null when the term says nothing the objective sets (or is not written). */
export function checkAgainstObjective(
  term: Pick<DealTerm, "key" | "value" | "state">,
  objective: DealObjective | null,
): ObjectiveCheck | null {
  if (!objective || term.state === "to_define" || term.value === null)
    return null;
  if (term.key === "master_split") {
    // PDS's line of the split (02/12/2026: each party named); none said
    // yet, nothing to compare.
    const units = pdsUnitsOf(term.value as TermValue<"parties">);
    if (units === null) return null;
    return units >= objective.pds.min
      ? { within: true, label: t.within }
      : { within: false, label: t.belowShare(formatShare(objective.pds.min)) };
  }
  if (term.key === "advance") {
    const cents = (term.value as TermValue<"money">).cents;
    const max = objective.advanceMaxCents;
    if (max === null)
      return cents === 0
        ? { within: true, label: t.within }
        : { within: false, label: t.noAdvance };
    return cents <= max
      ? { within: true, label: t.within }
      : { within: false, label: t.aboveAdvance(formatAmount(max)) };
  }
  return null;
}
