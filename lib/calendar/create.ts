// What the Calendrier lets one create (docs/ARCHITECTURE.md § 8, « Calendrier »):
// a click on a free day or slot, or the page's « Nouveau », picks one of these
// and opens its own form with the day (and hour) already filled. The forms and
// their actions are the existing ones; this only says who may start which.
// Client-safe.

import { can, type Access } from "@/lib/auth/access";

/**
 * In the menu's order. A task is not here: « Mes tâches » (`personal_tasks`)
 * are not in the Calendrier, so one created from it would not appear on its
 * day.
 */
export const CREATE_KINDS = ["session", "call"] as const;
export type CreateKind = (typeof CREATE_KINDS)[number];

/** The day, and its hours when the click was on a slot of the week
 * (minutes of the Paris day; `null`: a day of the month, no hour). */
export type CreateSlot = {
  day: string;
  start: number | null;
  end: number | null;
};

/**
 * What the viewer may create. Any member plans a call; a studio session
 * takes `manage_sessions` (the form's own rule, written again by RLS). A day
 * gone offers both: a call or a session can be recorded after the fact.
 */
export function creatableKinds(access: Access): CreateKind[] {
  return CREATE_KINDS.filter(
    (kind) => kind === "call" || can(access, "manage_sessions"),
  );
}
