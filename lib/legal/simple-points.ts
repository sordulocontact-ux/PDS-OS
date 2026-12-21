// The Juridique of a project of its own as a frieze (Sacha, 04/12/2026:
// « étends la frise partout »), on the model of a collective's son
// (lib/legal/points.ts): its steps as points on a line, then the open point
// alone. A display only: every step of the journey (lib/legal/journey.ts)
// stays one, at its address, with its rules; each is on exactly one point.
//
// One Dossier for every project (Sacha, 04/12/2026, « aligne le simple sur
// le collectif »): before the Confirmation, Questions → Confirmation →
// Prêt pour la sortie, as a collective's « Projet » — the démarches only
// proposed are not shown, the Dossier decides them (no more État des lieux,
// Plan d'action nor « Suivi »). Once confirmed (its plan launched with it),
// its two steps leave the frieze (Sacha, 17/12/2026: the former point
// « Dossier » said twice what was done), changed from the header's « ⋯ »:
// Accord (each person's agreement, a borrowing),
// Fiches, Répartition, SACEM, Prêt pour la sortie. An agreement that asks
// nothing (« Pas d'accord nécessaire ») folds at the foot of « Accord »
// (« Sans accord · n »), as in a son; unlike a son, the main artist's
// agreement is a démarche like any other (not the label's own).

import "server-only";

import type { Demarche } from "@/lib/legal/demarches/build";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import {
  LEGAL_POINTS,
  pointEntry,
  pointOfStep,
  type LegalPoint,
  type LegalPointKey,
} from "@/lib/legal/points";
import { stepFinished } from "@/lib/legal/title-groups";
import { noAccordKeys } from "@/lib/legal/title-layout";
import { isLocked, type JourneyStep } from "@/lib/ui/journey";
import { LEGAL_POINT_ROUTES, legalPointHref } from "@/lib/ui/legal-steps";

const fr = { legalCollective, legalDemarches };

// The Dossier's steps (lib/legal/journey.ts).
const DOSSIER: readonly string[] = ["framing", "confirmation"];

export type SimplePoints = {
  points: LegalPoint[];
  // The agreements folded at the foot of « Accord ».
  withoutAccord: string[];
};

const isRoute = (key: LegalPointKey) =>
  (LEGAL_POINT_ROUTES as readonly string[]).includes(key);

/** A project of its own's points, in order, none empty. */
export function simplePoints(
  projectId: string,
  steps: JourneyStep[],
  demarches: Demarche[],
): SimplePoints {
  // Confirmed with its plan launched (the one gesture of the Confirmation).
  const confirmed =
    steps.find((s) => s.key === "confirmation")?.status === "done";
  const pointOfKey = (step: JourneyStep): LegalPointKey | null => {
    // Confirmed, its two steps leave the frieze (Sacha, 17/12/2026: « ça
    // sert à rien », the same thing said twice): « Modifier les questions »
    // in the header's « ⋯ » (DossierMenu).
    if (DOSSIER.includes(step.key)) return confirmed ? null : pointOfStep(step);
    // Proposed only: the Dossier decides them first.
    if (step.group === fr.legalDemarches.groups.proposed) return null;
    return pointOfStep(step);
  };
  // Folded only when « Accord » has something else to show: never a step
  // the frieze cannot reach.
  const folded = new Set(noAccordKeys(demarches, () => false).withoutAccord);
  const accords = steps.filter((s) => pointOfKey(s) === "accords");
  const withoutAccord = accords.some((s) => !folded.has(s.key))
    ? accords.filter((s) => folded.has(s.key)).map((s) => s.key)
    : [];
  const skip = new Set(withoutAccord);
  const byPoint = new Map<LegalPointKey, JourneyStep[]>();
  for (const step of steps) {
    if (skip.has(step.key)) continue;
    const key = pointOfKey(step);
    if (key) byPoint.set(key, [...(byPoint.get(key) ?? []), step]);
  }
  const points = LEGAL_POINTS.flatMap((key): LegalPoint[] => {
    const list = byPoint.get(key);
    if (!list || list.length === 0) return [];
    const left = list.filter((s) => !stepFinished(s));
    const entry = pointEntry(list);
    const single = list.length === 1;
    return [
      {
        key,
        // A point of one step of the Dossier is named as the step
        // (« Questions », not a son's « Questions sur les sons »).
        label:
          single && DOSSIER.includes(list[0].key)
            ? list[0].title
            : fr.legalCollective.frieze.points[key],
        steps: list,
        state:
          left.length === 0
            ? "done"
            : left.some((s) => !isLocked(s.status))
              ? "current"
              : "todo",
        mine: left.some((s) => s.actor?.viewer && !isLocked(s.status)),
        href:
          isRoute(key) && !single
            ? legalPointHref(
                projectId,
                key as (typeof LEGAL_POINT_ROUTES)[number],
              )
            : (entry?.href ?? list[0].href),
        lines: isRoute(key) || !single,
      },
    ];
  });
  return { points, withoutAccord };
}
