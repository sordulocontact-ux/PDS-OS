// What the Calendrier's drag-to-move says back (docs/ARCHITECTURE.md § 8,
// « Calendrier »). Client-safe: the server action and the board share it.

/** Why a date was not moved: shown as a toast, the item put back. */
export type MoveError =
  // Not a call, a session or a free task, or a malformed request.
  | "invalid_input"
  // A day before today: a date is never moved into the past.
  | "past"
  // Not the viewer's to move (the record's own « Modifier » rules, and RLS).
  | "forbidden"
  | "not_found"
  // Too late: a call already recorded, a session begun or reported, a task done.
  | "closed"
  // The new hours do not fit in the day.
  | "invalid"
  | "failed";

export type MoveResult =
  // `googleFailed`: moved, but the label's Google Agenda was not told.
  { ok: true; googleFailed: boolean } | { ok: false; error: MoveError };
