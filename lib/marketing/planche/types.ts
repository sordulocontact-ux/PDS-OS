// The eight types of an action of the Brief de sortie (proto
// briefs-moins-algo.html, « Planche 3 », Sacha 04/12/2026). The icon says
// the type; there is no colour per type (colour is kept for states). A
// content type is a line of strategy_deliverables, the others a lever
// without deliverable (migration 20261205100101). Pure, import-free but
// types: `pnpm test` runs it as is (scripts/planche.test.mjs).

import type { ActionFamily, ActionType } from "../actions/types";

export const PLANCHE_TYPES = [
  "clip",
  "social",
  "playlist",
  "press",
  "influence",
  "visual",
  "event",
  "other",
] as const;
export type PlancheType = (typeof PLANCHE_TYPES)[number];

export const isPlancheType = (value: unknown): value is PlancheType =>
  typeof value === "string" &&
  (PLANCHE_TYPES as readonly string[]).includes(value);

const CONTENTS: readonly PlancheType[] = ["clip", "social", "visual"];

/** A content to produce (clip, contenus réseaux, pochette) or not. */
export const typeFamily = (type: PlancheType): ActionFamily =>
  CONTENTS.includes(type) ? "content" : "campaign";

/** The type an action is shown as, from what the code reads of it
 * (lib/marketing/actions/kinds.ts): a short or a capsule are « contenus
 * réseaux », a cover a « pochette », a pitch « playlisting ». */
export function plancheTypeOf(type: ActionType): PlancheType {
  switch (type) {
    case "clip":
      return "clip";
    case "short":
    case "content":
      return "social";
    case "cover":
      return "visual";
    case "pitch":
      return "playlist";
    case "press":
    case "influence":
    case "event":
    case "other":
      return type;
  }
}

/** The other way, for what follows an action (its frieze, its activation):
 * plancheTypeOf(actionTypeOf(t)) === t for the eight. */
export function actionTypeOf(type: PlancheType): ActionType {
  switch (type) {
    case "social":
      return "content";
    case "visual":
      return "cover";
    case "playlist":
      return "pitch";
    default:
      return type;
  }
}

/** The stored type of a row (null: read from its words). */
export const storedType = (value: string | null | undefined) =>
  isPlancheType(value) ? value : null;
