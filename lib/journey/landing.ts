import { routes } from "@/lib/auth/redirects";
import { framingLanding } from "@/lib/framing/journey";
import { entryHref as legalEntryHref } from "@/lib/legal/demarches/where";
import { distributionStepHref } from "@/lib/ui/distribution-steps";
import type { JourneyStep } from "@/lib/ui/journey";
import { masterStepHref } from "@/lib/ui/master-steps";
import { reviewStepHref } from "@/lib/ui/review-steps";

import type { ModuleJourney } from "./types";

// Where each module opens (docs/VISION-UX.md § 4, « On arrive au bon
// endroit »), from its journey: the module's entry page redirects there, and
// the project's navigation links there directly (docs/ARCHITECTURE.md § 3
// bis, « Entrée d'un module ») — a redirect after the page started showed
// an empty page, then a second skeleton. Pure.

/** The step a Master, Distribution or Suivi & bilan opens on: the viewer's,
 * else the one in progress or waiting, else the last. */
export function entryStep(steps: JourneyStep[]): JourneyStep | undefined {
  return (
    steps.find((s) => s.actor?.viewer) ??
    steps.find((s) => s.status === "current" || s.status === "waiting") ??
    steps.at(-1)
  );
}

type MasterKey = Parameters<typeof masterStepHref>[1];
type ReviewKey = Parameters<typeof reviewStepHref>[1];
type DistributionKey = Parameters<typeof distributionStepHref>[1];

export const masterEntry = (projectId: string, steps: JourneyStep[]) =>
  masterStepHref(projectId, (entryStep(steps)?.key ?? "final") as MasterKey);

export const reviewEntry = (projectId: string, steps: JourneyStep[]) =>
  reviewStepHref(projectId, (entryStep(steps)?.key ?? "closure") as ReviewKey);

export const distributionEntry = (
  projectId: string,
  steps: JourneyStep[],
  // A collective's release (lot 15).
  releaseId: string | null = null,
) =>
  distributionStepHref(
    projectId,
    // The Préparation has no gesture (audit du 04/12/2026, D-B1): never the
    // entry while another step of the Dossier waits.
    (entryStep(steps.filter((s) => s.key !== "prep" || s.actor))?.key ??
      "prep") as DistributionKey,
    releaseId,
  );

/** Where each entry of the project's navigation and each Marketing pill
 * opens, keyed like them; an entry left out keeps its own page, which
 * redirects (a module without a journey for this viewer yet). A
 * collective's Master, Juridique and Distribution keep their own page: it
 * lists their titles, or opens the only one (Sacha, 28/11/2026, never a
 * title chosen by the code). */
export function moduleEntries(
  projectId: string,
  journeys: ModuleJourney[],
  { collective = false }: { collective?: boolean } = {},
): Record<string, string> {
  const stepsOf = (module: string, part?: string) =>
    journeys.find((j) => j.module === module && j.part?.key === part)?.steps;
  const entries: Record<string, string | null> = {};
  const framing = stepsOf("framing");
  if (framing)
    entries.framing = routes.projectFramingStep(
      projectId,
      framingLanding(framing),
    );
  // A Master of several titles (its journey counts them) keeps its own
  // page too: it opens on the viewer's title (29/11/2026).
  const several = journeys.some(
    (j) => j.module === "master" && j.count !== undefined,
  );
  const master = collective || several ? undefined : stepsOf("master");
  if (master?.length) entries.master = masterEntry(projectId, master);
  const legal = collective ? undefined : stepsOf("legal");
  if (legal) entries.legal = legalEntryHref(projectId, legal, {});
  const distribution = collective ? undefined : stepsOf("distribution");
  if (distribution?.length)
    entries.distribution = distributionEntry(projectId, distribution);
  // The Marketing opens on its page (Marketing par action, 03/12/2026):
  // the rétroplanning, never a part chosen by the code.
  if (journeys.some((j) => j.module === "marketing"))
    entries.marketing = routes.projectMarketing(projectId);
  return Object.fromEntries(
    Object.entries(entries).filter(
      (entry): entry is [string, string] => entry[1] !== null,
    ),
  );
}
