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

// The sort of an action (Ibé 09/12/2026, Sacha 11/12/2026): a deadline (its
// day is a limit), a launch (its day is when it goes out), a period (from
// its day to an end). Said by the shape on the Planche, never by a colour
// (colour is kept for states). Stored in timing_kind (migration
// 20261212120101); null: the default of its type, below.

export const TIMING_KINDS = ["deadline", "launch", "period"] as const;
export type TimingKind = (typeof TIMING_KINDS)[number];

export const isTimingKind = (value: unknown): value is TimingKind =>
  typeof value === "string" &&
  (TIMING_KINDS as readonly string[]).includes(value);

/**
 * The sort an action has when nobody chose one: a cover or a playlist pitch
 * is due by its day (Ibé: « la livraison de la cover = date limite » ; a
 * pitch is filed before a cut-off); a clip, social contents, press and an
 * event go out on their day (« capsule postée, relations presse lancées »);
 * an influence campaign runs over days (« du 10 au 20 »). « Autre » stays a
 * deadline, the most prudent reading of a single day.
 */
export const DEFAULT_TIMING: Record<PlancheType, TimingKind> = {
  clip: "launch",
  social: "launch",
  playlist: "deadline",
  press: "launch",
  influence: "period",
  visual: "deadline",
  event: "launch",
  other: "deadline",
};

/** A new period's length, in days after its start, until one stretches it. */
export const DEFAULT_PERIOD_DAYS = 7;

/**
 * The sort an action is read as: the one chosen, else its type's. A period
 * known by its start only (an influence campaign written before 12/12/2026,
 * no end stored) is read as its launch: nothing is drawn that nobody said.
 */
export function timingOf(
  stored: string | null | undefined,
  type: PlancheType,
  start: number | null,
  end: number | null,
): TimingKind {
  const kind = isTimingKind(stored) ? stored : DEFAULT_TIMING[type];
  return kind === "period" && start !== null && end === null ? "launch" : kind;
}

/** A period's end once its start changed: kept when it still follows the
 * start, else the start itself; a new period runs DEFAULT_PERIOD_DAYS. */
export function endAfter(
  start: number | null,
  end: number | null,
  bound = 365,
): number | null {
  if (start === null) return null;
  if (end === null) return Math.min(bound, start + DEFAULT_PERIOD_DAYS);
  return Math.max(start, end);
}
