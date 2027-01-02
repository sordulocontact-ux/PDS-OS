// Where each part of a collective's Juridique stands, in one line (proto
// « juridique-par-son », 03/12/2026): « Projet » and each son, in the list
// of the Juridique (« Où il en est »), named by the point of its frieze
// (« À vous · Fiches », lib/legal/points.ts). A son before the Confirmation
// is closed (« Après : Confirmation ») and leads to the Dossier. Pure,
// client-safe.

import { journey } from "@/lib/i18n/fr/journey";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { entryPoint, pointEntry, scopePoints } from "@/lib/legal/points";
import {
  PROJECT_SCOPE,
  stepFinished,
  type LegalScope,
  type TitleLayout,
} from "@/lib/legal/title-groups";
import {
  isLocked,
  lowerFirst,
  prereqsOf,
  type JourneyStep,
} from "@/lib/ui/journey";
import { LEGAL_TITLE_CREDITS_SEGMENT } from "@/lib/ui/legal-steps";

const fr = { journey, legalCollective };
const t = fr.legalCollective.list;
const CREDITS_PREFIX = `${LEGAL_TITLE_CREDITS_SEGMENT}:`;

export type ScopeLine = {
  text: string;
  // me: the viewer's gesture (« À vous · Fiches »); done: a check before
  // it; lock: a padlock before it.
  tone: "me" | "done" | "lock" | null;
};

/** One line for a scope: closed, finished, the viewer's point, whom it
 * waits for, or what its first locked step waits for. */
export function scopeLine(layout: TitleLayout, scope: LegalScope): ScopeLine {
  const line = pointLine(layout, scope);
  // A title's authors still to credit are said whatever point presses.
  const credits = scope.steps.find(
    (s) => s.key.startsWith(CREDITS_PREFIX) && !stepFinished(s),
  );
  if (!credits || scope.closed || line.text === credits.actor?.todo)
    return line;
  return { ...line, text: `${line.text} · ${t.creditsMissing}` };
}

function pointLine(layout: TitleLayout, scope: LegalScope): ScopeLine {
  if (scope.closed) return { text: t.after, tone: "lock" };
  const left = scope.steps.filter((s) => !stepFinished(s));
  if (scope.steps.length > 0 && left.length === 0)
    return { text: t.done, tone: "done" };
  const point = entryPoint(scopePoints(layout, scope));
  const entry = point ? pointEntry(point.steps) : null;
  if (!point || !entry) return { text: "", tone: null };
  // « Projet » once its Dossier is confirmed: only the Sortie is left,
  // nobody's gesture until the sons are done.
  const dossier = scope.steps.find((s) => s.key === "confirmation");
  if (
    scope.key === PROJECT_SCOPE &&
    dossier?.status === "done" &&
    (isLocked(entry.status) || !entry.actor)
  )
    return { text: t.dossierDone, tone: "done" };
  if (isLocked(entry.status)) {
    const missing = prereqsOf(entry, scope.steps).filter((p) => !p.done);
    return {
      text: missing.length
        ? `Après : ${missing.map((p) => p.label).join(", ")}`
        : point.label,
      tone: "lock",
    };
  }
  // The gesture and whom it is about, never the point's name alone (audit
  // du 04/12/2026, G12: « À vous · Accord » on three sons said nothing).
  if (point.mine)
    return {
      text: t.line(t.me, entry.actor?.viewer ? entry.actor.todo : point.label),
      tone: "me",
    };
  if (entry.actor)
    return {
      text: entry.actor.todo
        ? `${fr.journey.now.waitFor(entry.actor.name)} · ${lowerFirst(entry.actor.todo)}`
        : t.line(entry.actor.name, point.label),
      tone: null,
    };
  return { text: point.label, tone: null };
}

/** In a son's journey, the accord of a guest comes first (proto: « Accord
 * d'Aya Nour », then the fiches, the split, the SACEM). */
export function guestAccordsFirst(
  steps: JourneyStep[],
  guestKeys: ReadonlySet<string>,
): JourneyStep[] {
  const first = steps.filter((s) => guestKeys.has(s.key));
  return first.length === 0
    ? steps
    : [...first, ...steps.filter((s) => !guestKeys.has(s.key))];
}
