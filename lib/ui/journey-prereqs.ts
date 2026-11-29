// A locked step names what it waits for and leads to it in one click (Sacha,
// 29/11/2026: « on ne sait pas c'est quel son et où le faire »; audit du
// Juridique du 29/11/2026). The Master has its own (lib/master-workflow/
// journey.ts, `linkPrereqs`); any other journey runs this one on its steps.
// Pure, client-safe.

import { journey } from "@/lib/i18n/fr/journey";
import {
  actionHref,
  isLocked,
  type JourneyPrereq,
  type JourneyStep,
  OPEN_STATUSES,
} from "@/lib/ui/journey";

const fr = { journey };

const t = fr.journey.prereqLinks;

/** The first open step up the chain of `step`'s prerequisites (itself when
 * it is open): the real cause of a lock (a démarche waits for the Plan
 * d'action, which waits for the Confirmation, which waits for the Cadrage
 * juridique the viewer has to answer). */
function openRoot(
  step: JourneyStep,
  byKey: Map<string, JourneyStep>,
  seen: Set<string> = new Set(),
): JourneyStep | null {
  if (seen.has(step.key)) return null;
  seen.add(step.key);
  if (OPEN_STATUSES.includes(step.status)) return step;
  if (!isLocked(step.status)) return null;
  for (const key of step.prereq) {
    const prereq = byKey.get(key);
    if (!prereq || prereq.status === "done") continue;
    const root = openRoot(prereq, byKey, seen);
    if (root) return root;
  }
  return null;
}

/** The first prerequisite of another module, still to do and linked, up
 * the chain of a locked step (none: nothing to lead to). */
function linkedOutside(
  step: JourneyStep,
  byKey: Map<string, JourneyStep>,
  seen: Set<string> = new Set(),
): JourneyPrereq | null {
  if (seen.has(step.key)) return null;
  seen.add(step.key);
  const own = (step.external ?? []).find((p) => !p.done && p.links?.length);
  if (own) return own;
  for (const key of step.prereq) {
    const prereq = byKey.get(key);
    if (!prereq || !isLocked(prereq.status)) continue;
    const found = linkedOutside(prereq, byKey, seen);
    if (found) return found;
  }
  return null;
}

/** The shortcut to an open step: the viewer's own gesture, said as its
 * verb; else the step, with whom it waits for. */
function linkTo(root: JourneyStep): { label: string; href: string } {
  return {
    label: root.actor?.viewer
      ? root.actor.todo
      : root.actor
        ? t.openWho(root.title, root.actor.name)
        : t.open(root.title),
    href: actionHref(root),
  };
}

/**
 * Each locked step's prerequisites still to do become shortcuts: a
 * prerequisite open is linked to its gesture (the viewer's) or its step; one
 * itself locked names the first open step of its chain (« Plan d'action
 * (Cadrage juridique d'abord) ») and links to it. A prerequisite already
 * linked by its loader is kept as it is.
 */
export function linkLockedSteps<S extends JourneyStep>(steps: S[]): S[] {
  const byKey = new Map<string, JourneyStep>(steps.map((s) => [s.key, s]));
  const resolve = (key: string, label: string): JourneyPrereq | null => {
    const prereq = byKey.get(key);
    if (!prereq || prereq.status === "done") return null;
    const root = openRoot(prereq, byKey);
    if (!root) {
      // The chain ends on a lock of another module (« Démarrer la
      // stratégie » waits for the Plan du projet): its link is passed on
      // (audit des parcours du 29/11/2026).
      const outside = linkedOutside(prereq, byKey);
      return outside
        ? {
            key,
            label: t.chain(label, outside.label),
            done: false,
            links: outside.links,
          }
        : null;
    }
    return {
      key,
      label: root === prereq ? label : t.chain(label, root.title),
      done: false,
      links: [linkTo(root)],
    };
  };
  return steps.map((step) => {
    if (!isLocked(step.status)) return step;
    const own: string[] = [];
    const added: JourneyPrereq[] = [];
    for (const key of step.prereq) {
      const prereq = byKey.get(key);
      const linked = prereq ? resolve(key, prereq.title) : null;
      if (linked) added.push(linked);
      else own.push(key);
    }
    // A prerequisite of another kind that names a step of this journey (a
    // title's split waits for a person's fiche).
    const external = (step.external ?? []).map((p) =>
      p.done || p.links?.length ? p : (resolve(p.key, p.label) ?? p),
    );
    if (
      added.length === 0 &&
      external.every((p, i) => p === step.external?.[i])
    )
      return step;
    return { ...step, prereq: own, external: [...added, ...external] };
  });
}
