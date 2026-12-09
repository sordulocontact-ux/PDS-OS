import "server-only";

import { getProject } from "@/lib/projects/queries";
import { byProjectVersion } from "@/lib/projects/version-cache";

import { distributionJourneys } from "./distribution";
import { framingJourneys } from "./framing";
import { legalJourneys } from "./legal";
import { marketingJourneys } from "./marketing";
import { masterJourneys } from "./master";
import type { JourneyModuleKey, ModuleJourney } from "./types";

// One loader per workflow (docs/ARCHITECTURE.md § 3 ter): each returns the
// project's journeys of that workflow as JourneyStep[], read with the
// viewer's session, and nothing when the viewer may not read it.
type Loader = (projectId: string) => Promise<ModuleJourney[]>;

// Each workflow's journeys kept on their own, with the tables they read
// (lib/projects/version-cache.ts): a write in one workflow computes that
// workflow again, and the others are served as they were.
const kept = (name: string, loader: Loader): Loader =>
  byProjectVersion(`journey-${name}`, loader);

// Marketing by action (lib/journey/marketing.ts, 03/12/2026): the
// Stratégie, the Direction créative, one journey per action, the Bilan.
// « -4 »: the Marketing's points changed (05/12/2026), the Direction créative in two points (06/12).
const marketing: Loader = kept("marketing-6", marketingJourneys);

export const JOURNEY_LOADERS: Record<JourneyModuleKey, Loader> = {
  framing: kept("framing", framingJourneys),
  marketing,
  // « -2 »: the Master's Brief has no start choice (05/12/2026).
  master: kept("master-2", masterJourneys),
  // « -2 »: « Accords », one card per person, at /legal/accords (05/12/2026).
  legal: kept("legal-12", legalJourneys),
  // « -2 »: the platforms wait for the owner, never the detection
  // (05/12/2026).
  distribution: kept("distribution-3", distributionJourneys),
};

/** Whether the project's workflows are launched at all (no journeys before). */
export async function isLaunched(projectId: string): Promise<boolean> {
  const project = await getProject(projectId);
  return Boolean(project && project.stages.length > 0);
}
