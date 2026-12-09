// The points of an action and where each stands (computed, never stored:
// rule 6, docs/VISION-UX.md § 3). A point gathers what the code already
// computes elsewhere: the Fiche's phase (lib/design/sheet-phase.ts), the
// production's steps (lib/production/journey/steps.ts), the activation's
// phase and its first gesture (lib/activations/phase.ts, actors.ts). The
// results open on the day of the publication. Pure, client-safe.

import type { ActivationSummary } from "@/lib/activations/types";
import { phaseOf } from "@/lib/activations/phase";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import type {
  JourneyActor,
  JourneyPerson,
  JourneyStatus,
  JourneyStep,
} from "@/lib/ui/journey";

import { pointLabel, PRODUCTION_POINTS, pointOfProductionStep } from "./kinds";
import type { ActionPoint, ActionPointKey } from "./types";

const t = marketingActions;

export type FicheInput = {
  // Its sheet exists (a Conception deliverable); false: still to start.
  exists: boolean;
  done: boolean;
  doneAt: string | null;
  // The gesture the Conception computes (lib/design/journey.ts sheetAction).
  actor: JourneyActor | null;
};

export type PointsInput = {
  keys: ActionPointKey[];
  strategyValidated: boolean;
  owner: JourneyPerson | null;
  fiche: FicheInput | null;
  // The production's steps once a production sheet is open.
  production: JourneyStep[] | null;
  // The production is closed (delivered).
  delivered: boolean;
  light: boolean;
  activation: ActivationSummary | null;
  // The action's date: its results open then.
  date: string | null;
  today: string;
  // A playlists action (Sacha, 07/12/2026): its gestures said by name, its
  // results open on the release day (a curator adds only a title out).
  pitch?: boolean;
  releaseDate?: string | null;
};

const OPEN: JourneyStatus[] = ["current", "waiting", "rework"];

const actorOf = (
  who: JourneyPerson | null,
  todo: string,
): JourneyActor | null => (who ? { ...who, todo, kind: "do" } : null);

/** An open point's status: someone else's answer through a link or a
 * decision is a wait, as in the activations' journey. */
const openStatus = (actor: JourneyActor | null): JourneyStatus =>
  actor && !actor.viewer && (actor.viaLink || actor.kind === "validate")
    ? "waiting"
    : "current";

function fromActivation(a: ActivationSummary): JourneyActor | null {
  const first = a.actions.find((x) => x.who.viewer) ?? a.actions[0];
  if (!first) return null;
  return {
    name: first.who.name,
    viewer: first.who.viewer,
    viaLink: first.who.viaLink,
    todo: first.todo,
    kind: first.kind,
  };
}

/** The production's sub-steps of a point, and what they make of it. */
function productionPoint(
  key: ActionPointKey,
  steps: JourneyStep[],
  light: boolean,
): Pick<ActionPoint, "status" | "actor" | "sub"> | null {
  const sub = steps.filter((s) => pointOfProductionStep(s.key, light) === key);
  if (sub.length === 0) return null;
  const open = sub.filter((s) => OPEN.includes(s.status));
  const mine = open.find((s) => s.actor?.viewer);
  const first = mine ?? open[0];
  const status: JourneyStatus = sub.every((s) => s.status === "done")
    ? "done"
    : first
      ? first.status
      : sub.some((s) => s.status === "upcoming")
        ? "upcoming"
        : "blocked";
  return { status, actor: first?.actor ?? null, sub: sub.map((s) => s.key) };
}

export function actionPoints(i: PointsInput): ActionPoint[] {
  const out: ActionPoint[] = [];
  const prev = () => out.at(-1);
  const afterPrev = (): ActionPoint["lockedBy"] => {
    const p = prev();
    return p ? { step: p.label } : { strategy: true };
  };
  const point = (
    key: ActionPointKey,
    rest: Partial<ActionPoint> & { status: JourneyStatus },
  ): ActionPoint => ({
    key,
    label: pointLabel(key),
    actor: null,
    doneAt: null,
    lockedBy: null,
    sub: PRODUCTION_POINTS[key] ?? [],
    ...rest,
  });
  const a = i.activation;
  const phase = a ? phaseOf(a) : null;
  for (const key of i.keys) {
    const before = prev();
    const ready = before ? before.status === "done" : i.strategyValidated;
    if (!ready && !(phase !== null && phase >= 1 && key !== "fiche")) {
      // Nothing opens before the Stratégie is validated, nor before the
      // point that comes first (a legacy activation already launched is
      // read as it stands, below).
      if (key === "fiche" && i.fiche?.done)
        out.push(point(key, { status: "done", doneAt: i.fiche.doneAt }));
      else out.push(point(key, { status: "blocked", lockedBy: afterPrev() }));
      continue;
    }
    switch (key) {
      case "fiche": {
        const f = i.fiche;
        if (f?.done) {
          out.push(point(key, { status: "done", doneAt: f.doneAt }));
          break;
        }
        const actor = f?.exists
          ? f.actor
          : actorOf(i.owner, t.todo.startFiche);
        out.push(point(key, { status: openStatus(actor), actor }));
        break;
      }
      case "quote":
      case "prep":
      case "shoot":
      case "post":
      case "versions":
      case "delivery": {
        if (i.delivered) {
          out.push(point(key, { status: "done" }));
          break;
        }
        const first = key === "quote" || key === "versions";
        if (!i.production) {
          if (first) {
            const actor = actorOf(i.owner, t.todo.whoProduces);
            out.push(point(key, { status: openStatus(actor), actor }));
          } else out.push(point(key, { status: "blocked", lockedBy: afterPrev() }));
          break;
        }
        const p = productionPoint(key, i.production, i.light);
        if (!p) out.push(point(key, { status: "blocked", lockedBy: afterPrev() }));
        else
          out.push(
            point(key, {
              ...p,
              lockedBy: OPEN.includes(p.status) || p.status === "done" ? null : afterPrev(),
            }),
          );
        break;
      }
      case "publish":
      case "diffusion":
      case "prepare": {
        if (!a) {
          const actor = actorOf(
            i.owner,
            key === "prepare"
              ? i.pitch
                ? t.todo.preparePitch
                : t.todo.prepare
              : key === "diffusion"
                ? t.todo.diffuse
                : t.todo.publish,
          );
          out.push(point(key, { status: openStatus(actor), actor }));
          break;
        }
        if (phase === -1) {
          out.push(point(key, { status: "obsolete" }));
          break;
        }
        // Prepared once launched (audit du parcours Marketing, lot 6: the
        // launch is the last gesture of « Préparer », at its foot).
        if ((phase ?? 0) >= 1) {
          out.push(point(key, { status: "done" }));
          break;
        }
        const actor = i.pitch
          ? actorOf(i.owner, t.todo.preparePitch)
          : fromActivation(a);
        out.push(point(key, { status: openStatus(actor), actor }));
        break;
      }
      case "launch": {
        if (!a || phase === null) {
          out.push(point(key, { status: "blocked", lockedBy: afterPrev() }));
          break;
        }
        if (phase === -1) {
          out.push(point(key, { status: "obsolete" }));
          break;
        }
        if (phase >= 2) {
          out.push(point(key, { status: "done" }));
          break;
        }
        const actor = i.pitch
          ? actorOf(i.owner, t.todo.depositPitches)
          : fromActivation(a);
        out.push(point(key, { status: openStatus(actor), actor }));
        break;
      }
      case "results":
      case "measure": {
        if (!a || phase === null) {
          out.push(point(key, { status: "blocked", lockedBy: afterPrev() }));
          break;
        }
        if (phase === -1) {
          out.push(point(key, { status: "obsolete" }));
          break;
        }
        if (phase === 5) {
          out.push(point(key, { status: "done", doneAt: a.closedAt ?? null }));
          break;
        }
        const day = i.pitch ? (i.releaseDate ?? null) : (a.dueOn ?? i.date);
        if (day && i.today < day) {
          out.push(
            point(key, {
              status: "upcoming",
              lockedBy: i.pitch ? { day, release: true } : { day },
            }),
          );
          break;
        }
        const actor = i.pitch
          ? actorOf(i.owner, t.todo.notePlaylists)
          : fromActivation(a);
        out.push(point(key, { status: openStatus(actor), actor }));
        break;
      }
    }
  }
  return out;
}
