// The project's Planning (proto validated 02/01/2027, « Par étape »): one
// line per subject, one milestone per kind and day, counted by the code
// (rule 6). Pure (a type import only): scripts/project-planning.test.mjs runs it.

export const PLANNING_LINES = [
  "deals",
  "contracts",
  "master",
  "sacem",
  "marketing",
  "distribution",
] as const;
export type PlanningLine = (typeof PLANNING_LINES)[number];

import type { Tone } from "@/lib/ui/state-tones";

export type PlanningTiming = "deadline" | "launch" | "period";

/** An artist or a title a milestone is about, and where it stands. */
export type PlanningPerson = {
  name: string;
  done: boolean;
  state: { label: string; tone: Tone } | null;
};

export type Milestone = {
  key: string;
  line: PlanningLine;
  kind: string;
  // Said as is, before its count.
  name: string;
  timing: PlanningTiming;
  // ISO days; `end`: a period's last.
  day: string;
  end: string | null;
  // « 3 sur 8 »; null: nothing to count.
  count: { done: number; total: number } | null;
  // Done; null: the base does not say (never late then).
  finished: boolean | null;
  people: PlanningPerson[];
};

/** « 3 sur 8 » of the people; null without anyone. */
export function countOf(people: readonly { done: boolean }[]) {
  return people.length
    ? { done: people.filter((p) => p.done).length, total: people.length }
    : null;
}

type Base = Pick<Milestone, "line" | "kind" | "name"> &
  Partial<Pick<Milestone, "timing" | "end">>;

/** One milestone counting `people`, on a day; null without a day or anyone. */
export function counted(
  base: Base,
  day: string | null,
  people: PlanningPerson[],
): Milestone | null {
  const count = countOf(people);
  if (!day || !count) return null;
  return {
    timing: "deadline",
    end: null,
    ...base,
    key: `${base.kind}-${day}`,
    day,
    count,
    finished: count.done === count.total,
    people,
  };
}

/** Rows each with their own day: one counted milestone per day. */
export function groupByDay(
  base: Base,
  rows: readonly (PlanningPerson & { day: string | null })[],
): Milestone[] {
  const days = new Map<string, PlanningPerson[]>();
  for (const { day, ...person } of rows)
    if (day) days.set(day, [...(days.get(day) ?? []), person]);
  return [...days]
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([day, people]) => counted(base, day, people) ?? []);
}

/** Whole days late: a deadline passed and known not done; else 0. */
export function lateDays(
  m: Pick<Milestone, "timing" | "day" | "finished">,
  today: string,
): number {
  if (m.timing !== "deadline" || m.finished !== false || m.day >= today)
    return 0;
  return Math.round(
    (Date.parse(`${today}T12:00:00Z`) - Date.parse(`${m.day}T12:00:00Z`)) /
      86_400_000,
  );
}

/** The lines that have something dated, in their order, and how many of
 * their milestones are late. */
export function planningLines(
  milestones: readonly Milestone[],
  today: string,
): { line: PlanningLine; late: number }[] {
  return PLANNING_LINES.flatMap((line) => {
    const own = milestones.filter((m) => m.line === line);
    return own.length
      ? [{ line, late: own.filter((m) => lateDays(m, today) > 0).length }]
      : [];
  });
}
