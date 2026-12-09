// What an action is, read from its words and from what it holds (rule 6:
// code, never a model): a content to produce, typed like the Conception's
// formats (lib/design/formats.ts), or a campaign without content, typed
// like the activations (lib/activations/kind-of-lever.ts), with the
// playlists apart (« Pitch aux playlists »). Its frieze follows. Pure,
// client-safe.

import { kindOfLever } from "@/lib/activations/kind-of-lever";
import type { ActivationKind } from "@/lib/activations/model";
import { deliverableFormat } from "@/lib/design/formats";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import { trackOf } from "@/lib/production/track";

import type { ActionFamily, ActionPointKey, ActionType } from "./types";

const t = marketingActions;

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** A content's type, from its title and its lever's words. */
export function contentType(title: string, leverLabel: string | null): ActionType {
  const f = deliverableFormat(title, leverLabel);
  return f === "clip" || f === "short" || f === "cover" ? f : "content";
}

const PLAYLISTS = /(playlist|pitch|curat)/;

/** A lever's type: a campaign, or a content still without its deliverable
 * (a « Clip » lever retained with nothing under it). */
export function leverType(label: string): {
  family: ActionFamily;
  type: ActionType;
} {
  if (PLAYLISTS.test(normalize(label)))
    return { family: "campaign", type: "pitch" };
  const kind = kindOfLever(label);
  if (kind === "content")
    return { family: "content", type: contentType(label, null) };
  return { family: "campaign", type: kind };
}

/** The activation kind a campaign action starts as. */
export function activationKindOf(type: ActionType): ActivationKind {
  if (type === "influence" || type === "press" || type === "event")
    return type;
  if (type === "pitch") return "other";
  return "content";
}

/**
 * The points of an action's frieze (audit du parcours Marketing,
 * 04/12/2026, lot 3: a frieze reads at about six points). A content: its
 * Fiche, its production (a shoot's Devis, Tournage, Montage — the former
 * Préparation is in Tournage, the Livraison in Montage; a cover's or a
 * teaser's Versions), its publication (a clip's diffusion), its results.
 * A campaign: Préparer, Lancer, Mesurer.
 */
export function pointsOf(
  family: ActionFamily,
  type: ActionType,
  name: string,
  derived = false,
): ActionPointKey[] {
  if (family === "campaign") return ["prepare", "launch", "measure"];
  const light = derived || trackOf(name, null) === "artwork" || type === "cover";
  const production: ActionPointKey[] = light
    ? ["versions"]
    : ["quote", "shoot", "post"];
  return [
    "fiche",
    ...production,
    type === "clip" ? "diffusion" : "publish",
    "results",
  ];
}

/** The production steps a point gathers (lib/production/journey/steps.ts),
 * in the order they open: each stays a line of its point, with its gesture
 * and its address (ProductionLines). The preparation (`call`: PO's points,
 * a production call) is the first line of Tournage: an external quote no
 * longer waits for it (lot 4). */
export const PRODUCTION_POINTS: Partial<Record<ActionPointKey, string[]>> = {
  quote: ["organisation", "quote"],
  shoot: [
    "call",
    "direction",
    "follow-up",
    "gear",
    "locations",
    "call-sheet",
    "readiness",
    "shoot",
    "rushes",
  ],
  post: ["post", "control", "delivery"],
  versions: ["organisation", "post", "control", "delivery"],
};

/** The former points (« Préparation », « Livraison ») and where their
 * addresses now open: an old link (?etape=preparation, a notification)
 * lands on the point that holds its steps. */
export const LEGACY_POINTS: Partial<Record<ActionPointKey, ActionPointKey>> = {
  prep: "shoot",
  delivery: "post",
};

/** The point a production step belongs to, for a shoot or a light journey. */
export function pointOfProductionStep(
  step: string,
  light: boolean,
): ActionPointKey {
  if (light) return "versions";
  for (const [point, steps] of Object.entries(PRODUCTION_POINTS))
    if (point !== "versions" && steps?.includes(step))
      return point as ActionPointKey;
  return "quote";
}

export const pointLabel = (key: ActionPointKey) => t.points[key];

/** Two levers that say the same thing: one's words start with the other's
 * (« Clip » and « Clip en plan-séquence nocturne… »). */
export function sameThing(a: string, b: string): boolean {
  const x = normalize(a);
  const y = normalize(b);
  if (!x || !y) return false;
  return x === y || y.startsWith(`${x} `) || x.startsWith(`${y} `);
}

/** A short name for a lever that is a whole sentence: its first clause. */
export function shortName(label: string): string {
  const first = label.split(/[.(:]/)[0]?.trim() ?? label;
  return first.length > 0 && first.length <= 60 ? first : label.slice(0, 60);
}
