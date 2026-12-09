// The Bilan of the Marketing (ticket d'Ibé « Bilan, validation et clôture
// du Marketing »), on its page below the rétroplanning: the follow-up of the
// Stratégie (KPIs and recommendations, before and after the release), then
// the Suivi & bilan's three steps (bilan provisoire with its reserves,
// validated by the direction; the reserves arbitrated; the closing).
// Client-safe.

import { routes } from "@/lib/auth/redirects";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import type { JourneyStep } from "@/lib/ui/journey";

const t = marketingActions;

export const BILAN_SLUGS = {
  suivi: "suivi",
  bilan: "bilan",
  reserves: "reserves",
  closure: "cloture",
} as const;
export type BilanPoint = keyof typeof BILAN_SLUGS;

export function bilanPointOf(value: unknown): BilanPoint | null {
  const slug = Array.isArray(value) ? value[0] : value;
  const hit = Object.entries(BILAN_SLUGS).find(([, s]) => s === slug);
  return hit ? (hit[0] as BilanPoint) : null;
}

/** The follow-up as the frieze's first point (never anyone's task), then
 * the review's steps. */
export function bilanSteps(projectId: string, steps: JourneyStep[]): JourneyStep[] {
  const suivi: JourneyStep = {
    key: "suivi",
    href: routes.projectMarketingBilan(projectId, BILAN_SLUGS.suivi),
    title: t.bilan.suivi,
    why: "",
    status: "upcoming",
    owner: null,
    validator: null,
    prereq: [],
    next: [],
    actor: null,
    summary: null,
  };
  return [suivi, ...steps];
}
