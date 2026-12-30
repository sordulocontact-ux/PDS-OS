// An action is never born late (demo with Ibé, 21/12/2026): when it is
// written for the first time, a day the code computed (a J-n kept while the
// release changes, a card dropped on the frieze) is today at the earliest,
// and a past day chosen by hand is refused. An action already written keeps
// its dates: late once they pass. Pure and import-free: `pnpm test` runs it
// as is (scripts/marketing-born.test.mjs).

const DAY_MS = 86_400_000;

/** The J-n of today from a release day ("YYYY-MM-DD"), null without one:
 * the earliest a new action's day may be. */
export function todayOffset(
  releaseDate: string | null,
  today: string,
): number | null {
  if (!releaseDate) return null;
  return Math.round((Date.parse(today) - Date.parse(releaseDate)) / DAY_MS);
}

/** Whether a J-n falls before today. */
export function bornLate(
  offset: number | null,
  releaseDate: string | null,
  today: string,
): boolean {
  const floor = todayOffset(releaseDate, today);
  return offset !== null && floor !== null && offset < floor;
}

/** A computed day brought to today at the earliest; a period never ends
 * before it starts. */
export function bornDays(
  days: { offset: number | null; end: number | null },
  releaseDate: string | null,
  today: string,
): { offset: number | null; end: number | null } {
  if (!bornLate(days.offset, releaseDate, today)) return days;
  const offset = todayOffset(releaseDate, today) as number;
  return {
    offset,
    end: days.end === null ? null : Math.max(days.end, offset),
  };
}
