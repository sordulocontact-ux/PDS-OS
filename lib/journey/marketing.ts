import "server-only";

import { fr } from "@/lib/i18n/fr";
import { loadMarketingActions } from "@/lib/marketing/actions/load";
import { actionPointHref, actorAnchor } from "@/lib/marketing/actions/href";
import {
  actionName,
  type MarketingAction,
} from "@/lib/marketing/actions/types";
import { strategyFrieze } from "@/lib/marketing/strategy/data";
import { strategyStepData } from "@/lib/strategy/step-data";
import type { JourneyStep } from "@/lib/ui/journey";

import { designJourneys } from "./design";
import { reviewJourneys } from "./review";
import type { ModuleJourney } from "./types";

const label = () => fr.shell.project.sidebar.marketing;

/** An action's points as the journey's steps: each opens on its point, the
 * gesture on its section (a production step's anchor). */
export function actionSteps(
  projectId: string,
  a: MarketingAction,
): JourneyStep[] {
  return a.points.map((p) => {
    const href = actionPointHref(projectId, a.id, p.key);
    return {
      key: `${a.id}:${p.key}`,
      href,
      title: p.label,
      subject: actionName(a),
      why: "",
      status: p.status,
      owner: null,
      validator: null,
      prereq: [],
      next: [],
      actor: p.actor
        ? {
            ...p.actor,
            href: actionPointHref(projectId, a.id, p.key, actorAnchor(p.actor)),
          }
        : null,
      summary: null,
      // A period's results are due at its end (12/12/2026).
      due:
        p.key === "results" || p.key === "measure"
          ? (a.endDate ?? a.date)
          : ["publish", "diffusion", "launch"].includes(p.key)
            ? a.date
            : null,
    };
  });
}

/** The Marketing's name of an action: the title it is for, else its release
 * when the project has several (« Clip · Dernier tram »). */
export const actionLabel = (a: MarketingAction, several: boolean) =>
  several && !a.title ? `${a.name} · ${a.release.name}` : actionName(a);

/**
 * The Marketing by action for loadProjectJourneys (proto
 * marketing-action.html, 03/12/2026): the Stratégie's two points, the
 * Direction créative (the Conception's global steps), one journey per
 * action (its frieze), the Bilan. One « À vous » for the whole Marketing,
 * counted from these. Replaces the five parts' loaders.
 */
export async function marketingJourneys(
  projectId: string,
): Promise<ModuleJourney[]> {
  const [ctx, actions, design, review] = await Promise.all([
    strategyStepData(projectId),
    loadMarketingActions(projectId),
    designJourneys(projectId),
    reviewJourneys(projectId),
  ]);
  if (!ctx) return [];
  const out: ModuleJourney[] = [
    {
      module: "marketing",
      label: label(),
      part: { key: "strategy", label: fr.marketingStrategy.title },
      steps: strategyFrieze(projectId, ctx),
    },
  ];
  for (const j of design)
    out.push({
      ...j,
      part: { key: "design", label: fr.marketingActions.page.creative },
      steps: j.steps.filter((s) => s.key !== "sheets"),
    });
  const releases = new Set(actions.map((a) => a.release.id ?? ""));
  for (const a of actions) {
    if (a.cancelled) continue;
    out.push({
      module: "marketing",
      label: label(),
      part: { key: `action:${a.id}`, label: actionLabel(a, releases.size > 1) },
      steps: actionSteps(projectId, a),
    });
  }
  for (const j of review)
    out.push({
      ...j,
      part: { key: "review", label: fr.marketingActions.page.bilan },
    });
  return out;
}
