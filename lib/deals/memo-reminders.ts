// How often a deal memo sent by e-mail is reminded (Sacha 17/12/2026; the
// database's check, 20261217180101): every 5 hours in the day, or every 1,
// 2, 3 or 7 days at 10 h. Client-safe: the form's choices and the action's
// check read this list.

export const REMINDER_RHYTHMS = [5, 24, 48, 72, 168] as const;
export type ReminderRhythm = (typeof REMINDER_RHYTHMS)[number];

/** The rhythm checked by default: every day at 10 h, as before. */
export const DEFAULT_REMINDER_RHYTHM: ReminderRhythm = 24;

export const isReminderRhythm = (value: number): value is ReminderRhythm =>
  (REMINDER_RHYTHMS as readonly number[]).includes(value);
