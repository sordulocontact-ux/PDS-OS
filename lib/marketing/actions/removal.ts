// « Retirer du plan » from an action's page, and its « Annuler » (30/12/2026):
// which row goes, and what the row added back must be told. Pure and
// import-free but types: `pnpm test` runs it as is
// (scripts/marketing-removal.test.mjs).

import type { MarketingAction } from "./types";

export type ActionLine = { kind: "deliverable" | "lever"; id: string };

/** The one row an action is written in; none for an action of several
 * levers, of the Conception or of an activation alone. */
export function actionLine(
  refs: Pick<MarketingAction["refs"], "strategyDeliverableId" | "leverIds">,
): ActionLine | null {
  if (refs.strategyDeliverableId)
    return { kind: "deliverable", id: refs.strategyDeliverableId };
  return refs.leverIds.length === 1
    ? { kind: "lever", id: refs.leverIds[0] }
    : null;
}

/** A content that is the only one under a lever still kept: once gone, the
 * lever would show as an action in its place. */
export const leverResurfaces = (
  lever: { state: string } | null,
  contents: number,
) => lever !== null && lever.state !== "rejected" && contents <= 1;

/** A content's titles as written (deliverable_titles): one title is given to
 * the action added back; anything else is set on it afterwards. */
export function contentScope(
  rows: Array<{ scope: string; title_id: string | null }>,
) {
  const titleIds = rows.flatMap((r) => (r.title_id ? [r.title_id] : []));
  const whole = rows.find((r) => !r.title_id)?.scope;
  if (whole === "all_titles" || whole === "none")
    return { titleId: null, scope: { kind: whole, titleIds: [] as string[] } };
  if (titleIds.length > 1)
    return { titleId: null, scope: { kind: "titles" as const, titleIds } };
  return { titleId: titleIds[0] ?? null, scope: null };
}
