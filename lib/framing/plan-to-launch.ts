// What the launched Plan du projet still has to launch: a workflow placed
// in it before « Lancer le plan » started them all (« Lancer maintenant »),
// and the Stratégie, the Master or the Juridique left out of it (« Ajouter
// et lancer »). The plan's page shows the buttons, the Cadrage's journey
// makes it the owner's gesture on « Plan du projet » (audit des parcours du
// 29/11/2026: a launch left to do was in neither Travail nor « Maintenant »).
// Pure, client-safe.

import type { PlanWorkflow } from "@/lib/plan/propose";

/** Workflows left out of a plan that may still be added to it. */
const ADDABLE = ["strategy", "master", "legal"] as const;

export function workflowsToLaunch(
  items: ReadonlyArray<{
    workflow: PlanWorkflow | null;
    launchedAt: string | null;
  }>,
  // The workflows the project has (applicableWorkflows): no Master without
  // a title (recette 19/10).
  applies: readonly string[],
): { waiting: PlanWorkflow[]; absent: PlanWorkflow[] } {
  const waiting = items.flatMap((i) =>
    i.workflow && !i.launchedAt ? [i.workflow] : [],
  );
  const absent = ADDABLE.filter(
    (w) =>
      (w !== "master" || applies.includes("master")) &&
      !items.some((i) => i.workflow === w),
  );
  return { waiting, absent };
}
