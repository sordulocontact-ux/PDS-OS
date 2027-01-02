// A collective (PDS Mic) is one show: one video, every single out the same
// day. Its Marketing is one row of actions for the whole project, plus a row
// per title that was pushed (proto « Marketing d'un PDS Mic » v6, Sacha
// 30/12/2026). Here: which releases it shows, which title an action is for,
// which release it counts from. Pure and import-free but types: `pnpm test`
// runs it as is (scripts/marketing-title-of.test.mjs).

import type { PlancheType } from "../planche/types";
import type { ActionRelease, ActionTitle } from "./types";

/** A release an action may be for, with what places it. */
export type MarketingRelease = ActionRelease & {
  id: string;
  // Null: the project's own release (a single's, a collective's compilation).
  titleId: string | null;
};

export type MarketingReleases = {
  // What the screens show, by date (no date last): a collective has one, the
  // project's (`main`).
  list: Array<ActionRelease & { titleId: string | null }>;
  // What an action « pour tout le projet » counts from.
  main: ActionRelease;
  // Every live release, to find the one an action is written with.
  all: MarketingRelease[];
  collective: boolean;
  // The release an action of the whole project may have been written with
  // before the single row (the Brief's former default).
  defaultId: string | null;
  // A collective's titles, in their order; empty for any other project.
  titles: ActionTitle[];
};

const byDate = (a: { date: string | null }, b: { date: string | null }) =>
  (a.date ?? "9999").localeCompare(b.date ?? "9999");

export function buildReleases(input: {
  // The live releases (abandoned titles' left out).
  releases: MarketingRelease[];
  projectTitle: string;
  dueDate: string | null;
  collective: boolean;
  titles: ActionTitle[];
}): MarketingReleases {
  const { collective, titles, projectTitle, dueDate } = input;
  const all = [...input.releases].sort(byDate);
  const own = all.find((r) => r.titleId === null);
  const first = own ?? all[0];
  if (!collective) {
    const main: ActionRelease = first ?? {
      id: null,
      name: projectTitle,
      date: dueDate,
    };
    return {
      list: all,
      main,
      all,
      collective,
      defaultId: main.id,
      titles: [],
    };
  }
  const main: ActionRelease = {
    id: own?.id ?? null,
    name: projectTitle,
    date: own?.date ?? all[0]?.date ?? dueDate,
  };
  return {
    list: [{ ...main, titleId: null }],
    main,
    all,
    collective,
    defaultId: first?.id ?? null,
    titles,
  };
}

/**
 * The title an action of a collective is for: the one written on it
 * (`explicit`: deliverable_titles or levers.title_id; null: written, but not
 * one title), else its release's when it is a title's other than the former
 * default. Null: the whole project.
 */
export function titleIdOf(
  releases: MarketingReleases,
  explicit: string | null | undefined,
  releaseId: string | null,
): string | null {
  if (!releases.collective) return null;
  if (explicit !== undefined) return explicit;
  if (releaseId === null || releaseId === releases.defaultId) return null;
  return releases.all.find((r) => r.id === releaseId)?.titleId ?? null;
}

/** The release an action is shown and dated from: its own, else its title's,
 * else the main one. A collective shows them all under the main one. */
export function placeRelease(
  releases: MarketingReleases,
  releaseId: string | null,
  titleId: string | null,
): ActionRelease {
  const found =
    (releaseId ? releases.all.find((r) => r.id === releaseId) : undefined) ??
    (titleId ? releases.all.find((r) => r.titleId === titleId) : undefined);
  const { main } = releases;
  if (releases.collective)
    return { id: main.id, name: main.name, date: found?.date ?? main.date };
  const release = found ?? main;
  return { id: release.id, name: release.name, date: release.date };
}

/** A collective's row shows every release as one: a write that hands that one
 * back keeps the release the action was written with. */
export const keepsStoredRelease = (
  releases: MarketingReleases,
  releaseId: string | null,
) => releases.collective && releaseId === releases.main.id;

/** Levers that say the same thing about the same title are one action. */
export function groupLevers<T>(
  levers: T[],
  same: (a: T, b: T) => boolean,
  titleOf: (lever: T) => string | null,
): T[][] {
  const groups: T[][] = [];
  for (const lever of levers) {
    const group = groups.find(
      (g) => titleOf(g[0]) === titleOf(lever) && g.some((x) => same(x, lever)),
    );
    if (group) group.push(lever);
    else groups.push([lever]);
  }
  return groups;
}

// The day an action added after the validation starts on, in J-n (proto v6:
// the show's usual actions; a title is pushed after the release).
const COMMON_OFFSETS: Partial<Record<PlancheType, number>> = {
  visual: -10,
  playlist: -9,
  social: -3,
  clip: 0,
};

export function defaultOffset(type: PlancheType, forTitle: boolean): number {
  if (forTitle) return type === "clip" ? 21 : 14;
  return COMMON_OFFSETS[type] ?? 14;
}
