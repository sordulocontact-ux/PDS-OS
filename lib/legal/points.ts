// A collective's Juridique as a frieze (proto « juridique-par-son »,
// Proposition, Sacha 03/12/2026): « Projet » and each son show their steps
// as points on a line, then the open point alone, full width — like a deal's
// page. A son has four points at most, Accord → Fiches → Répartition →
// SACEM: what is done in parallel holds on one point (each guest's accord
// and each person's contract on « Accord », each person's fiche on
// « Fiches »), done once all it gathers is. No empty point: a son without a
// guest has no Accord. « Projet »: Questions sur les sons → Confirmation →
// Prêt pour la sortie. The states come from the journey's steps (computed,
// never stored). Pure, client-safe.

import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import {
  PROJECT_SCOPE,
  PROJECT_TITRE,
  stepFinished,
  type LegalScope,
  type TitleLayout,
} from "@/lib/legal/title-groups";
import { isLocked, type JourneyStep } from "@/lib/ui/journey";
import {
  LEGAL_ATTACH_SEGMENT,
  LEGAL_POINT_ROUTES,
  LEGAL_READY_KEY,
  LEGAL_TITLE_CREDITS_SEGMENT,
  LEGAL_TITLE_PLAN_SEGMENT,
  legalPointHref,
  type LegalPointRoute,
} from "@/lib/ui/legal-steps";

const fr = { legalCollective, legalDemarches };

/** The points, in the frieze's order. */
export const LEGAL_POINTS = [
  // « Dossier »: no point since 17/12/2026 (a confirmed Dossier leaves the
  // frieze, Sacha: « ça sert à rien »); kept for its former address, which
  // opens the Juridique's entry (PointStep).
  "dossier",
  "questions",
  "confirmation",
  "attach",
  // Each person's agreement, fiche and contract, one card per person, and
  // the borrowings (audit du 04/12/2026, decided 05/12/2026: « Accord » and
  // « Fiches » are one point).
  "accords",
  "split",
  "sacem",
  "ready",
] as const;
export type LegalPointKey = (typeof LEGAL_POINTS)[number];

export type LegalPoint = {
  key: LegalPointKey;
  label: string;
  // The journey's steps it gathers, in their order.
  steps: JourneyStep[];
  // done: all it gathers is; current: something is open; todo: locked.
  state: "done" | "current" | "todo";
  // One of its open steps waits for the viewer (its name in blue).
  mine: boolean;
  // Its address: a point of lines (Accord, Fiches) has its own, a point of
  // one step is that step's.
  href: string;
  // Shown as lines, one per step, each opening in place.
  lines: boolean;
};

const isRoute = (key: LegalPointKey): key is LegalPointRoute =>
  (LEGAL_POINT_ROUTES as readonly string[]).includes(key);

/** The point a step of the journey goes to; null: none (a step a collective
 * does not show). */
export function pointOfStep(
  step: Pick<JourneyStep, "key">,
): LegalPointKey | null {
  const at = step.key.indexOf(":");
  const prefix = at < 0 ? step.key : step.key.slice(0, at);
  switch (prefix) {
    case "framing":
      return "questions";
    case "confirmation":
      return "confirmation";
    case LEGAL_READY_KEY:
      return "ready";
    case LEGAL_ATTACH_SEGMENT:
      return "attach";
    // What a son needs before its split exists: its authors, its split
    // added to a plan launched before it.
    case LEGAL_TITLE_CREDITS_SEGMENT:
    case LEGAL_TITLE_PLAN_SEGMENT:
    case "split":
      return "split";
    case "sacem":
      return "sacem";
    // A borrowing is an accord with its right holders; a person's fiche
    // and agreement are their one card (05/12/2026).
    case "clearance":
    case "fiche":
    case "person":
      return "accords";
    default:
      return null;
  }
}

/** The step a point opens on: the viewer's, else one open, else the first
 * still to do, else its last. */
export function pointEntry(steps: JourneyStep[]): JourneyStep | null {
  const left = steps.filter((s) => !stepFinished(s));
  return (
    left.find((s) => s.actor?.viewer && !isLocked(s.status)) ??
    left.find((s) => !isLocked(s.status)) ??
    left[0] ??
    steps.at(-1) ??
    null
  );
}

/** A scope's points, in order, none empty. « Projet » never shows the
 * démarches only proposed before the Confirmation: the Dossier decides
 * them. */
export function scopePoints(
  layout: Pick<
    TitleLayout,
    "projectId" | "fiches" | "withoutAccord" | "mainAccords"
  >,
  scope: LegalScope,
): LegalPoint[] {
  // An agreement that asks nothing is no démarche of « Accord » (Sacha,
  // 03/12/2026): never counted, nor a point of its own.
  const skip = new Set([...layout.withoutAccord, ...layout.mainAccords]);
  const project = scope.key === PROJECT_SCOPE;
  // Confirmed, the Dossier's Questions and Confirmation leave the frieze
  // (Sacha, 17/12/2026): their answers are changed from the header's « ⋯ ».
  const confirmed = scope.steps.some(
    (s) => s.key === "confirmation" && s.status === "done",
  );
  const steps = (
    project
      ? scope.steps.filter((s) => s.group !== fr.legalDemarches.groups.proposed)
      : scope.steps
  ).filter(
    (s) => !(confirmed && (s.key === "framing" || s.key === "confirmation")),
  );
  const byPoint = new Map<LegalPointKey, JourneyStep[]>();
  for (const step of steps) {
    if (skip.has(step.key)) continue;
    const key = pointOfStep(step);
    if (key) byPoint.set(key, [...(byPoint.get(key) ?? []), step]);
  }
  return LEGAL_POINTS.flatMap((key): LegalPoint[] => {
    const list = byPoint.get(key);
    if (!list || list.length === 0) return [];
    const left = list.filter((s) => !stepFinished(s));
    const lines = isRoute(key) || list.length > 1;
    const entry = pointEntry(list);
    return [
      {
        key,
        label: fr.legalCollective.frieze.points[key],
        steps: list,
        state:
          left.length === 0
            ? "done"
            : left.some((s) => !isLocked(s.status))
              ? "current"
              : "todo",
        mine: left.some((s) => s.actor?.viewer && !isLocked(s.status)),
        href:
          isRoute(key) && list.length > 1
            ? legalPointHref(
                layout.projectId,
                key,
                scope.titleId ?? PROJECT_TITRE,
              )
            : (entry?.href ?? list[0].href),
        lines,
      },
    ];
  });
}

/** Where a scope opens (Sacha, 03/12/2026): finished, on its last point;
 * else the point that waits for the viewer, else one in progress, else the
 * first still to do. */
export function entryPoint(points: LegalPoint[]): LegalPoint | null {
  if (points.every((p) => p.state === "done")) return points.at(-1) ?? null;
  return (
    points.find((p) => p.mine) ??
    points.find((p) => p.state === "current") ??
    points.find((p) => p.state !== "done") ??
    null
  );
}

/** Where « Projet » or a son opens, from the list, the trail's chevron or
 * an address that names the son: a son before the Confirmation opens the
 * Dossier's step in progress. */
export function scopeEntryHref(
  layout: TitleLayout,
  scope: LegalScope,
): string | null {
  const project =
    layout.scopes.find((s) => s.key === PROJECT_SCOPE) ?? layout.scopes[0];
  const shown = scope.closed && project ? project : scope;
  return entryPoint(scopePoints(layout, shown))?.href ?? null;
}

/** The point a step or an address shows, in its scope. */
export function pointOf(
  points: LegalPoint[],
  { stepKey, point }: { stepKey: string | null; point?: LegalPointKey | null },
): LegalPoint | null {
  if (stepKey)
    return points.find((p) => p.steps.some((s) => s.key === stepKey)) ?? null;
  return points.find((p) => p.key === point) ?? null;
}
