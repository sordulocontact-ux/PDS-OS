// The negotiation objective face to what is on the table (proto
// docs/protos/negociation-deal.html, v4 « Face à l'objectif »): the share of
// the master PDS keeps on a gauge, the advance or fee in words. What is on
// the table is the value agreed, else the one PO read and nobody checked
// yet. Every figure and verdict is computed here from the objective the
// direction validated, never written by hand nor by PO (rule 6). A term the
// deal does not have, or the objective does not set, has no row.
// Client-safe.

import type { DealObjective } from "@/lib/deals/objective";
import { advanceText } from "@/lib/deals/objective";
import {
  checkAgainstObjective,
  type ObjectiveCheck,
} from "@/lib/deals/objective-check";
import { formatTermValue, termLabel } from "@/lib/deals/term-format";
import type { TermProposal } from "@/lib/deals/term-groups";
import { pdsUnitsOf, type PartiesValue } from "@/lib/deals/term-shares";
import type { DealTerm, TermValue } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { FULL, formatShare } from "@/lib/legal/splits/shares";

/** What a row's gauge or words say the objective is. */
export type BandGoal =
  { kind: "range"; min: number; max: number } | { kind: "words"; text: string };

export type BandRow = {
  key: "master_split" | "advance";
  label: string;
  goal: BandGoal;
  // What is on the table; null when nothing says it yet.
  shown: {
    text: string;
    // The share on the gauge, in units (the share row only).
    at: number | null;
    // Read by PO in a call, not checked by a person yet.
    pending: boolean;
  } | null;
  check: ObjectiveCheck | null;
};

type OnTable = { value: TermValue; state: DealTerm["state"]; pending: boolean };

export function objectiveBand(
  terms: DealTerm[],
  proposals: TermProposal[],
  objective: DealObjective | null,
): BandRow[] {
  if (!objective) return [];
  const read = new Map(proposals.map((p) => [p.termKey, p]));
  const find = (key: string) => terms.find((t) => t.key === key);
  const onTable = (term: DealTerm): OnTable | null => {
    const p = read.get(term.key);
    if (p) return { value: p.value, state: p.state, pending: true };
    return term.state !== "to_define" && term.value
      ? { value: term.value, state: term.state, pending: false }
      : null;
  };
  const rows: BandRow[] = [];

  const master = find("master_split");
  if (master) {
    const table = onTable(master);
    const units = table ? pdsUnitsOf(table.value as PartiesValue) : null;
    rows.push({
      key: "master_split",
      label: dealNegotiation.band.share,
      goal: { kind: "range", min: objective.pds.min, max: objective.pds.max },
      shown:
        table && units !== null
          ? { text: formatShare(units), at: units, pending: table.pending }
          : null,
      check: table
        ? checkAgainstObjective({ key: master.key, ...table }, objective)
        : null,
    });
  }

  const advance = find("advance");
  if (advance) {
    const table = onTable(advance);
    rows.push({
      key: "advance",
      label: termLabel(advance),
      goal: { kind: "words", text: advanceText(objective.advanceMaxCents) },
      shown: table
        ? {
            text: formatTermValue("money", table.value) ?? "",
            at: null,
            pending: table.pending,
          }
        : null,
      check: table
        ? checkAgainstObjective({ key: advance.key, ...table }, objective)
        : null,
    });
  }
  return rows;
}

/** A share in units as a position on the gauge, 0 to 100. */
export const gaugePercent = (units: number) =>
  Math.min(100, Math.max(0, (units / FULL) * 100));
