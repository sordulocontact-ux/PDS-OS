// Shapes of the Marketing by action (proto marketing-action.html, Sacha
// 03/12/2026): « une action marketing = un objet, une page, un parcours ».
// An action composes what already exists about one content or one campaign
// (the Brief's line, its Fiche, its production, its activation), never a
// table of its own. Client-safe.

import type { TimingKind } from "@/lib/marketing/planche/types";
import type { JourneyActor, JourneyStatus } from "@/lib/ui/journey";

/** With a content to produce (Fiche → production → publication →
 * résultats), or without (Préparer → Lancer → Mesurer). */
export type ActionFamily = "content" | "campaign";

export type ActionType =
  | "clip"
  | "short"
  | "cover"
  | "content"
  | "pitch"
  | "press"
  | "influence"
  | "event"
  | "other";

/** A point of an action's frieze. */
export type ActionPointKey =
  | "fiche"
  | "quote"
  | "prep"
  | "shoot"
  | "post"
  | "versions"
  | "delivery"
  | "publish"
  | "diffusion"
  | "results"
  | "prepare"
  | "launch"
  | "measure";

/** The release an action is dated from (« Pour »): a release of the
 * project, or the project itself when it has none yet. */
export type ActionRelease = {
  // Null: the project's own date (no release row).
  id: string | null;
  name: string;
  date: string | null;
};

/** A title of a collective an action is for. */
export type ActionTitle = {
  id: string;
  name: string;
  // Who is on it, null when its name says it already.
  artist: string | null;
  position: number;
  abandoned: boolean;
};

export type ActionPoint = {
  key: ActionPointKey;
  label: string;
  status: JourneyStatus;
  // Who acts on it now, when it is open.
  actor: JourneyActor | null;
  // The day it was reached (ISO instant or date), for the frieze.
  doneAt: string | null;
  // What it waits for when locked: a point's label, or a day.
  // `release`: the day is the release's (« S'ouvre le …, jour de la
  // sortie. »).
  lockedBy:
    | { step: string }
    | { day: string; release?: boolean }
    | { strategy: true }
    | null;
  // The production steps it gathers (lib/production/journey/steps.ts keys).
  sub: string[];
};

export type MarketingAction = {
  // The address of its page: its Brief line (strategy_deliverables or
  // levers), else its activation, else its Conception deliverable.
  id: string;
  family: ActionFamily;
  type: ActionType;
  name: string;
  // The longer words of a lever folded into it (two « clip » levers).
  description: string | null;
  release: ActionRelease;
  // The release its row is written with (moving it keeps that one in a
  // collective, where `release` is the project's).
  releaseRowId: string | null;
  // The one title of a collective it is for; null: the whole project.
  title: ActionTitle | null;
  offsetDays: number | null;
  // ISO day: its release's date + its offset, else the date it carries.
  date: string | null;
  // Its sort (timingOf: chosen, else its type's) and, for a period, its
  // end in J-n of the same release and its day (12/12/2026).
  timing: TimingKind;
  endOffsetDays: number | null;
  endDate: string | null;
  // Its estimate in the Brief (budget lines), and the approved quote that
  // replaces it once there.
  estimateCents: number;
  quoteCents: number | null;
  refs: {
    strategyDeliverableId: string | null;
    designDeliverableId: string | null;
    designSheetId: string | null;
    productionSheetId: string | null;
    leverIds: string[];
    activationId: string | null;
    budgetLineIds: string[];
  };
  points: ActionPoint[];
  // Every point done (closed), or its activation cancelled.
  done: boolean;
  cancelled: boolean;
};

/** What an action costs in the one computation of the rest: its approved
 * quote, else its estimate. */
export const costOf = (
  a: Pick<MarketingAction, "estimateCents" | "quoteCents">,
) => a.quoteCents ?? a.estimateCents;

/** Its name where no row says which title it is for. */
export const titledName = (name: string, title: string | null) =>
  title ? `${name} · ${title}` : name;
export const actionName = (a: Pick<MarketingAction, "name" | "title">) =>
  titledName(a.name, a.title?.name ?? null);

/** An action already started: its Fiche, its production (or its quote) or
 * its activation exists. Its type is then said, never changed (the Planche
 * of the Brief, Sacha 04/12/2026). */
export const actionStarted = (
  a: Pick<MarketingAction, "refs" | "quoteCents">,
) =>
  Boolean(
    a.refs.designSheetId ||
    a.refs.productionSheetId ||
    a.refs.activationId ||
    a.quoteCents !== null,
  );
