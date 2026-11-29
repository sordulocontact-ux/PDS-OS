import "server-only";

import { fr } from "@/lib/i18n/fr";
import { withTitre } from "@/lib/legal/title-groups";
import {
  actionTitle,
  masterJourneyContext,
  masterTitleJourneys,
  type MasterTitleJourneys,
} from "@/lib/master-workflow/journey-context";
import { journeyStand } from "@/lib/overview/cards";
import { isWorkflowLaunched } from "@/lib/plan/queries";
import { actionHref, type JourneyStep } from "@/lib/ui/journey";

import type { ModuleJourney } from "./types";

/**
 * The Master's journey for the project's « Maintenant » (lib/journey/
 * sources.ts): its five steps once the Plan du projet launched it, nothing
 * before (the module is locked until then). A Master of several titles is
 * worked title by title: each action opens on the title it is made on, and
 * the navigation counts one « À vous » per title, as the list of the titles
 * says it (audit du 29/11/2026).
 */
export async function masterJourneys(
  projectId: string,
): Promise<ModuleJourney[]> {
  if (!(await isWorkflowLaunched(projectId, "master"))) return [];
  const [{ steps }, titles] = await Promise.all([
    masterJourneyContext(projectId),
    masterTitleJourneys(projectId),
  ]);
  const label = fr.shell.project.sidebar.master;
  if (!titles) return [{ module: "master", label, steps }];
  return [
    {
      module: "master",
      label,
      steps: steps.map((step) => onItsTitle(step, titles)),
      count: mineCount(steps, titles),
    },
  ];
}

/** The step's action opens on the title it is made on. */
function onItsTitle(
  step: JourneyStep,
  titles: MasterTitleJourneys,
): JourneyStep {
  const titre = step.actor ? actionTitle(step, titles) : null;
  return titre && step.actor
    ? {
        ...step,
        actor: { ...step.actor, href: withTitre(actionHref(step), titre) },
      }
    : step;
}

/** The titles « À vous » in the list of the titles, plus the viewer's
 * actions that are the project's alone (an invoice, an engineer's
 * message). */
function mineCount(steps: JourneyStep[], titles: MasterTitleJourneys) {
  const onTitles = titles.filter((title) => journeyStand(title.steps).mine);
  const projectOnly = steps.filter(
    (step) =>
      step.actor?.viewer &&
      !titles.some((title) =>
        title.steps.some((s) => s.key === step.key && s.actor?.viewer),
      ),
  );
  return onTitles.length + projectOnly.length;
}
