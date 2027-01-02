// How a page of artists, sessions or deals is looked at (Sacha, 31/12/2026,
// after the Réseau), kept in the URL: its folders (the bare path), the whole
// table (`?affichage=tableau`), one list (`?liste=`) or one of the page's own
// folders (`?dossier=`: a project, an engineer). Client-safe, pure.

import { routes } from "@/lib/auth/redirects";
import type { RecordList, RecordListKind } from "@/lib/record-lists/types";
import { filterValues } from "@/lib/ui/filter-options";
import type { UrlFilterGroup } from "@/components/ui/url-filters";
import { recordLists } from "@/lib/i18n/fr/record-lists";
import { viewHref } from "@/lib/ui/view-href";

export const recordListPath = (kind: RecordListKind): string =>
  ({ artist: routes.artists, session: routes.sessions, deal: routes.deals })[
    kind
  ];

type Params = Record<string, string | string[] | undefined>;
const one = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) || null;

export type ListPageView = {
  mode: "folders" | "table" | "list" | "folder";
  list: RecordList | null;
  folder: string | null;
  // The « Liste » filter of the whole table: list ids.
  inLists: string[];
  // What the page's links keep to stay on this view.
  params: Record<string, string | null>;
};

// The params of the view itself.
const OWN = ["liste", "dossier", "affichage", "listes"];

/**
 * Anything else in the URL (a tab, a filter, a sheet to open) is a question
 * to the table: the links of the rest of the app open it. A list one no
 * longer reads, or a folder that holds nothing (`folders`), falls back to
 * the entry.
 */
export function listPageViewOf(
  params: Params,
  lists: RecordList[],
  folders: readonly string[],
): ListPageView {
  const list = lists.find((l) => l.id === one(params.liste)) ?? null;
  const asked = Object.keys(params).some((key) => !OWN.includes(key));
  const named = one(params.dossier);
  const folder = !list && named && folders.includes(named) ? named : null;
  const inLists =
    list || folder
      ? []
      : filterValues(params.listes).filter((id) =>
          lists.some((l) => l.id === id),
        );
  const mode = list
    ? "list"
    : folder
      ? "folder"
      : one(params.affichage) === "tableau" || asked || inLists.length > 0
        ? "table"
        : "folders";
  return {
    mode,
    list,
    folder,
    inLists,
    params: {
      liste: list?.id ?? null,
      dossier: folder,
      affichage: mode === "table" ? "tableau" : null,
    },
  };
}

/** Whether a row belongs to what is looked at. */
export function inListView(
  view: ListPageView,
  lists: RecordList[],
  id: string,
  folders: readonly string[],
): boolean {
  if (view.list) return view.list.recordIds.includes(id);
  if (view.folder) return folders.includes(view.folder);
  return (
    view.inLists.length === 0 ||
    lists.some((l) => view.inLists.includes(l.id) && l.recordIds.includes(id))
  );
}

export const listHref = (kind: RecordListKind, id: string) =>
  viewHref(recordListPath(kind), { liste: id });
export const folderHref = (kind: RecordListKind, value: string) =>
  viewHref(recordListPath(kind), { dossier: value });

/** « Liste », the first filter of the whole table. */
export function listFilterGroup(
  view: ListPageView,
  lists: RecordList[],
): UrlFilterGroup[] {
  if (view.mode !== "table") return [];
  return [
    {
      key: "listes",
      label: recordLists.filter.label,
      allLabel: recordLists.filter.all,
      options: lists.map((l) => ({ value: l.id, label: l.name })),
      current: view.inLists,
    },
  ];
}
