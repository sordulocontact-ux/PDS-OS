// The views and filters of the Deals page (BIZ 4), read from the URL and
// offered from what the tab holds. Client-safe, pure code.

import type { UrlFilterGroup } from "@/components/ui/url-filters";
import { isClosedStage, type Deal } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import {
  filterValues,
  matchesAny,
  optionsOfNames,
} from "@/lib/ui/filter-options";

/** One list, four views (never three lists Opportunités / Négociations /
 * Accords): the open deals, the ones to follow up, signed, abandoned. */
export const DEAL_VIEWS = ["open", "follow-up", "signed", "abandoned"] as const;
/** « À traiter »: the deals whose next move is the reader's (Ibé 30/11/2026,
 * « Mes deals »). Only for whoever negotiates without working on the label
 * (`dealViewsFor(true)`), where it opens first. */
export type DealView = (typeof DEAL_VIEWS)[number] | "todo";

/** The tabs of the list, in order: `focus` for the negotiator's « Mes deals ». */
export const dealViewsFor = (focus: boolean): readonly DealView[] =>
  focus ? ["todo", ...DEAL_VIEWS] : DEAL_VIEWS;

/** The tab the URL asks, else the first one (« À traiter » for a negotiator,
 * « En cours » for the others). */
export function dealViewOf(value: unknown, focus = false): DealView {
  const views = dealViewsFor(focus);
  return views.includes(value as DealView) ? (value as DealView) : views[0];
}

/** A follow-up whose date has come, on an open deal. */
export const followUpDue = (deal: Deal, today: string) =>
  !isClosedStage(deal.stage) &&
  deal.followUpOn !== null &&
  deal.followUpOn <= today;

/** `todo`: the ids of the deals whose move is the reader's (lib/deals/work.ts). */
export function inDealView(
  deal: Deal,
  view: DealView,
  today: string,
  todo: ReadonlySet<string> = new Set(),
) {
  if (view === "todo") return todo.has(deal.id);
  if (view === "signed") return deal.stage === "signed";
  if (view === "abandoned") return deal.stage === "abandoned";
  if (view === "follow-up") return followUpDue(deal, today);
  return !isClosedStage(deal.stage);
}

// Several values per axis (the « Filtres » panel): any of them.
export type DealFilters = {
  etape: string[];
  negociateur: string[];
  projet: string[];
};

export function dealFiltersOf(
  params: Record<string, string | string[] | undefined>,
): DealFilters {
  return {
    etape: filterValues(params.etape),
    negociateur: filterValues(params.negociateur),
    projet: filterValues(params.projet),
  };
}

/** The « Projet » filter's value for the deals without a project: the
 * list's last group, « Sans projet » (never a project's name). */
export const NO_PROJECT_FILTER = "~";

export const matchesDeal = (d: Deal, f: DealFilters) =>
  matchesAny(f.etape, d.stage) &&
  matchesAny(f.negociateur, d.assignee?.name) &&
  matchesAny(f.projet, d.projectId ? d.projectTitle : NO_PROJECT_FILTER);

/** Only what some deal of the tab holds. */
export function dealFilterGroups(
  rows: Deal[],
  current: DealFilters,
): UrlFilterGroup[] {
  const t = deals.filters;
  const stages = [...new Set(rows.map((d) => d.stage))];
  return [
    {
      key: "etape",
      label: t.stage,
      allLabel: t.stageAll,
      options: stages.map((s) => ({ value: s, label: deals.stages[s] })),
      current: current.etape,
    },
    {
      key: "negociateur",
      label: t.assignee,
      allLabel: t.assigneeAll,
      options: optionsOfNames(rows.map((d) => d.assignee?.name ?? null)),
      current: current.negociateur,
    },
    {
      key: "projet",
      label: t.project,
      allLabel: t.projectAll,
      // The groups of the list, « Sans projet » last like its group.
      options: [
        ...optionsOfNames(rows.map((d) => d.projectTitle)),
        ...(rows.some((d) => !d.projectId)
          ? [{ value: NO_PROJECT_FILTER, label: pdsMic.noProject }]
          : []),
      ],
      current: current.projet,
    },
  ];
}
