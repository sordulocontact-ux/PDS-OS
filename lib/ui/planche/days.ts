// The days of the Planche, computed by the code from the release date of the
// lane (rule 6: never by a model). Client-safe.

import { addDays, dayOffset } from "@/lib/strategy/calendar";
import { formatDay, formatShortDay } from "@/lib/utils/day";

/** The day an action falls on: its release's + its J-n. */
export const dayOf = (release: string | null, offset: number) =>
  release ? addDays(release, offset) : null;

/** Today in J-n of a release (the « Aujourd'hui » mark of a lane). */
export const offsetOf = (release: string | null, day: string) =>
  release ? dayOffset(day, release) : null;

/** « mar. 24/11 »: the day under a card being moved. */
export function shortWeekday(day: string): string {
  const [weekday] = formatDay(day).split(" ");
  return `${weekday.toLowerCase()} ${formatShortDay(day, { bare: true })}`;
}

/** « 24/11 ». */
export const shortDay = (day: string) => formatShortDay(day, { bare: true });

/** The day of the week alone, « mar », under a tick of the close view. */
export const weekdayOf = (day: string) =>
  formatDay(day).split(" ")[0].replace(".", "").toLowerCase();
