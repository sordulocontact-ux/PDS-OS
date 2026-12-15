// The Deals list by project (PDS MIC, Ibé 02/12/2026: « un tableau de suivi
// par projet […] comme ça Alizée peut suivre et relancer »): each group's
// heading, computed by code from every deal of the project the reader sees
// (rule 6), and the order of the groups. Client-safe, pure code.

import {
  awaitsAccord,
  groupDealsByProject,
  projectDealCounts,
} from "@/lib/deals/project-groups";
import type { ProjectDealCounts } from "@/lib/deals/project-groups";
import type { Deal } from "@/lib/deals/types";
import type { DealSchedule } from "@/lib/projects/deal-schedule";

/** The key of the deals without a project (« Sans projet »). */
export const NO_PROJECT = "none";

export type DealProjectHead = {
  // null: « Sans projet ».
  projectId: string | null;
  title: string | null;
  // The project's page, only when the reader sees the project.
  visible: boolean;
  counts: ProjectDealCounts;
  // The accords are due by: the nearest of the project's date (S-3 of the
  // shoot) and its deals' own; null once no deal waits for its accord.
  dueOn: string | null;
  overdue: boolean;
};

export const projectKeyOf = (d: Pick<Deal, "projectId">) =>
  d.projectId ?? NO_PROJECT;

/** Each project's heading, by key: from every deal the reader sees, not
 * the tab's (the heading says where the project stands, the rows what
 * the tab holds). */
export function dealProjectHeads(
  deals: readonly Deal[],
  schedules: ReadonlyMap<string, DealSchedule>,
  today: string,
): Record<string, DealProjectHead> {
  const heads: Record<string, DealProjectHead> = {};
  for (const group of groupDealsByProject(deals)) {
    const waiting = group.deals.some(awaitsAccord);
    const projectDue = group.projectId
      ? schedules.get(group.projectId)?.dealsDueOn
      : undefined;
    const dueOn = waiting
      ? ([projectDue, group.dueOn].filter(Boolean).sort()[0] ?? null)
      : null;
    heads[group.projectId ?? NO_PROJECT] = {
      projectId: group.projectId,
      title: group.projectTitle,
      visible: group.deals.some((d) => d.projectVisible),
      counts: group.counts,
      dueOn,
      overdue: dueOn !== null && dueOn < today,
    };
  }
  return heads;
}

export type DealRowGroup = {
  key: string;
  head: DealProjectHead | null;
  rows: Deal[];
};

/** The rows by project: the nearest deadline first, then by name,
 * « Sans projet » last; each group keeps the rows' order. */
export function groupDealRows(
  rows: readonly Deal[],
  heads: Readonly<Record<string, DealProjectHead>>,
): DealRowGroup[] {
  const groups = new Map<string, Deal[]>();
  for (const d of rows) {
    const key = projectKeyOf(d);
    const list = groups.get(key);
    if (list) list.push(d);
    else groups.set(key, [d]);
  }
  const out = [...groups.entries()].map(([key, list]) => ({
    key,
    head: headOfRows(heads[key] ?? null, list),
    rows: list,
  }));
  const rank = (g: DealRowGroup) => (g.key === NO_PROJECT ? 1 : 0);
  return out.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      compareDue(a.head?.dueOn ?? null, b.head?.dueOn ?? null) ||
      (a.head?.title ?? "").localeCompare(b.head?.title ?? "", "fr"),
  );
}

/**
 * A heading over rows that are all stopped (the « Abandonnés » tab, 12/12/
 * 2026): a stopped deal is never late nor waited for, so the heading counts
 * these rows only — no accords running, no date, never the red of the
 * project's other deals.
 */
function headOfRows(
  head: DealProjectHead | null,
  rows: readonly Deal[],
): DealProjectHead | null {
  if (!head || !rows.every((d) => d.stage === "abandoned")) return head;
  return {
    ...head,
    counts: projectDealCounts(rows),
    dueOn: null,
    overdue: false,
  };
}

/** The key of the rows gathered under « Autres deals ». */
export const OTHER_DEALS = "others";

export type DealListSections = {
  // The projects followed as one, each under its heading.
  projects: (DealRowGroup & { head: DealProjectHead })[];
  // The other rows, in the groups' order, each with its project's heading
  // (null: no project).
  others: { deal: Deal; head: DealProjectHead | null }[];
};

/**
 * The list in sections (Sacha 09/12/2026: five headings for seven deals):
 * a project holding two deals or more keeps its heading (« un tableau de
 * suivi par projet », Ibé 02/12/2026), counted on every deal the reader
 * sees of it, not on the tab's; a deal alone in its project, or without a
 * project, goes after them, its project in its own column.
 */
export function splitDealRowGroups(
  groups: readonly DealRowGroup[],
): DealListSections {
  const followed = (
    g: DealRowGroup,
  ): g is DealRowGroup & { head: DealProjectHead } =>
    g.key !== NO_PROJECT && g.head !== null && g.head.counts.total >= 2;
  return {
    projects: groups.filter(followed),
    others: groups
      .filter((g) => !followed(g))
      .flatMap((g) => g.rows.map((deal) => ({ deal, head: g.head }))),
  };
}

// A date before none.
function compareDue(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a < b ? -1 : 1;
}
