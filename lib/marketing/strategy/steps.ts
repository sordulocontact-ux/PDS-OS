// The Stratégie in two points (proto marketing-action.html, STRAT): Démarrer
// → Brief de sortie. The Brief is written, sent, and validated on the same
// page by the direction (no « Validation » step apart). Read from the
// journey the Stratégie already computes (lib/strategy/journey.ts): its
// « Démarrer », and its « Les 8 dimensions », « Validation du Brief » and
// « Stratégie validée » folded into one. Pure, client-safe.

import { routes } from "@/lib/auth/redirects";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import type { JourneyActor, JourneyStep } from "@/lib/ui/journey";
import { linkLockedSteps } from "@/lib/ui/journey-prereqs";

const t = marketingStrategy;

export const STRATEGY_POINTS = ["start", "brief"] as const;
export type StrategyPoint = (typeof STRATEGY_POINTS)[number];

export const STRATEGY_SLUGS: Record<StrategyPoint, string> = {
  start: "demarrer",
  brief: "brief",
};

export function strategyPointOf(value: unknown): StrategyPoint | null {
  const slug = Array.isArray(value) ? value[0] : value;
  return STRATEGY_POINTS.find((p) => STRATEGY_SLUGS[p] === slug) ?? null;
}

export type StrategyPeople = {
  owner: { name: string; viewer: boolean } | null;
  directionName: string | null;
};

export function strategySteps(
  projectId: string,
  old: JourneyStep[],
  people: StrategyPeople,
): JourneyStep[] {
  const by = (key: string) => old.find((s) => s.key === key);
  const start = by("start");
  const dims = by("dimensions");
  const validation = by("validation");
  const validated = by("validated");
  if (!start || !validation) return [];
  const href = (p: StrategyPoint) =>
    routes.projectMarketingStrategy(projectId, STRATEGY_SLUGS[p]);
  const first: JourneyStep = {
    ...start,
    key: "start",
    href: href("start"),
    title: t.points.start,
    actor: start.actor ? { ...start.actor, href: href("start") } : null,
  };
  const owned = (todo: string): JourneyActor | null =>
    people.owner
      ? {
          ...people.owner,
          viaLink: false,
          todo,
          kind: "do",
          href: href("brief"),
        }
      : null;
  let status = validation.status;
  let actor: JourneyActor | null = null;
  if (validation.status === "done" && validated?.status === "done") {
    status = "done";
  } else if (validation.status === "waiting") {
    actor = validation.actor
      ? { ...validation.actor, todo: t.todo.validate, href: href("brief") }
      : null;
  } else if (first.status !== "done") {
    status = "blocked";
  } else {
    // Written by the owner until sent; « Renvoyer » after a change asked
    // (the Brief comes back « à revoir »).
    status = "current";
    actor = owned(
      dims?.status === "rework"
        ? t.todo.resend(people.directionName ?? t.direction)
        : t.todo.write,
    );
  }
  const brief: JourneyStep = {
    ...validation,
    key: "brief",
    href: href("brief"),
    title: t.points.brief,
    why: "",
    status,
    actor,
    // Only « Démarrer » before it: the old steps' chain (« Les 8
    // dimensions ») is gone with them.
    prereq: ["start"],
    external: [],
    next: [],
    nextExternal: [],
  };
  return linkLockedSteps([first, brief]);
}
