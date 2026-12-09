// The deals of a list grouped by project (PDS MIC, Ibé 02/12/2026: « quand
// c'est un projet PDS Mic, c'est bien qu'il soit regroupé »), with the
// counts of each group computed by code, never stored (rule 6).
// Client-safe.

import {
  DEAL_OUTCOMES,
  type AgreementStatus,
  type Deal,
  type DealOutcome,
  type DealStage,
} from "@/lib/deals/types";

export type DealCountInput = {
  stage: DealStage;
  agreementStatus: AgreementStatus | null;
  outcome: DealOutcome | null;
  dueOn?: string | null;
};

export type ProjectDealCounts = {
  // Accord obtained: validated by the direction, contracting or signed.
  agreed: number;
  // In negotiation, or its accord proposed and waiting for the direction.
  negotiating: number;
  // To contact, or contacted (« Contacté »).
  toContact: number;
  // Stopped, and how (a deal abandoned before 04/12/2026 counts as other).
  stopped: number;
  stoppedBy: Record<DealOutcome, number>;
  total: number;
};

/** Where each deal of a project stands, counted. */
export function projectDealCounts(
  deals: readonly DealCountInput[],
): ProjectDealCounts {
  const stoppedBy = Object.fromEntries(
    DEAL_OUTCOMES.map((o) => [o, 0]),
  ) as Record<DealOutcome, number>;
  const counts: ProjectDealCounts = {
    agreed: 0,
    negotiating: 0,
    toContact: 0,
    stopped: 0,
    stoppedBy,
    total: deals.length,
  };
  for (const d of deals) {
    switch (d.stage) {
      case "to_contact":
      case "call_planned":
        counts.toContact += 1;
        break;
      case "negotiation":
        counts.negotiating += 1;
        break;
      case "agreement":
        if (d.agreementStatus === "validated") counts.agreed += 1;
        else counts.negotiating += 1;
        break;
      case "contracting":
      case "signed":
        counts.agreed += 1;
        break;
      case "abandoned":
        counts.stopped += 1;
        stoppedBy[d.outcome ?? "other"] += 1;
        break;
    }
  }
  return counts;
}

/** Still waiting for its accord: the date the negotiator answers by applies. */
export const awaitsAccord = (d: DealCountInput) =>
  d.stage === "to_contact" ||
  d.stage === "call_planned" ||
  d.stage === "negotiation";

export type DealProjectGroup<D extends DealCountInput = Deal> = {
  // null: the deals without a project (« Sans projet »), always last.
  projectId: string | null;
  projectTitle: string | null;
  deals: D[];
  counts: ProjectDealCounts;
  // The earliest date a deal still before its accord is due by; null: none.
  dueOn: string | null;
};

/** The deals by project, in the order the list gives them (each group at
 * its first deal), « Sans projet » last. */
export function groupDealsByProject<
  D extends DealCountInput & {
    projectId: string | null;
    projectTitle: string | null;
  },
>(deals: readonly D[]): DealProjectGroup<D>[] {
  const groups = new Map<string | null, D[]>();
  for (const d of deals) {
    const list = groups.get(d.projectId);
    if (list) list.push(d);
    else groups.set(d.projectId, [d]);
  }
  const out = [...groups.entries()].map(
    ([projectId, list]): DealProjectGroup<D> => {
      const due = list
        .filter((d) => awaitsAccord(d) && d.dueOn)
        .map((d) => d.dueOn as string)
        .sort();
      return {
        projectId,
        projectTitle: list[0]?.projectTitle ?? null,
        deals: list,
        counts: projectDealCounts(list),
        dueOn: due[0] ?? null,
      };
    },
  );
  return [
    ...out.filter((g) => g.projectId !== null),
    ...out.filter((g) => g.projectId === null),
  ];
}
