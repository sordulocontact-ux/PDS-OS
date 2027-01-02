// The filters of a list of sessions (Sacha, 31/12/2026: « la liste de tel
// ingé son »), kept in the URL. Pure.

import type { UrlFilterGroup } from "@/components/ui/url-filters";
import { sessions } from "@/lib/i18n/fr/sessions";
import type { StudioSessionRow } from "@/lib/sessions/types";
import {
  filterValues,
  matchesAny,
  matchesSome,
  optionsByName,
  optionsOfNames,
} from "@/lib/ui/filter-options";

export type SessionFilters = {
  inge: string[];
  artiste: string[];
  projet: string[];
  studio: string[];
};

export const sessionFiltersOf = (
  params: Record<string, string | string[] | undefined>,
): SessionFilters => ({
  inge: filterValues(params.inge),
  artiste: filterValues(params.artiste),
  projet: filterValues(params.projet),
  studio: filterValues(params.studio),
});

export const matchesSession = (s: StudioSessionRow, f: SessionFilters) =>
  matchesAny(f.inge, s.engineer) &&
  matchesAny(f.studio, s.studio) &&
  matchesSome(
    f.artiste,
    s.artists.map((a) => a.id),
  ) &&
  matchesSome(
    f.projet,
    s.projects.map((p) => p.id),
  );

/** Only what some session listed holds; `hide`: the axis the page is
 * opened from. */
export function sessionFilterGroups(
  rows: StudioSessionRow[],
  current: SessionFilters,
  hide?: keyof SessionFilters,
): UrlFilterGroup[] {
  const t = sessions.filters;
  const named = (list: { id: string; name: string }[]) =>
    optionsByName(new Map(list.map((r) => [r.id, r.name])));
  return (
    [
      ["inge", optionsOfNames(rows.map((s) => s.engineer))],
      ["artiste", named(rows.flatMap((s) => s.artists))],
      ["projet", named(rows.flatMap((s) => s.projects))],
      ["studio", optionsOfNames(rows.map((s) => s.studio))],
    ] as const
  )
    .filter(([key]) => key !== hide)
    .map(([key, options]) => ({
      key,
      label: t[key],
      allLabel: t.all,
      options: [...options],
      current: current[key],
    }));
}
