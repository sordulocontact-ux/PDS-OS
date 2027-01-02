import { IconSliders } from "nucleo-sharp-essential";

import { FormMessage } from "@/components/auth/form-message";
import { SessionFormButton } from "@/components/sessions/session-form-button";
import { SessionsList } from "@/components/sessions/sessions-list";
import { EmptyState } from "@/components/shell/empty-state";
import type { TableLists } from "@/components/record-lists/list-selection-gestures";
import { DataTableViews } from "@/components/ui/data-table";
import { UrlFilters } from "@/components/ui/url-filters";
import { sessions } from "@/lib/i18n/fr/sessions";
import {
  matchesSession,
  sessionFilterGroups,
  type SessionFilters,
} from "@/lib/sessions/filters";
import {
  DEFAULT_SESSION_VIEW,
  inSessionView,
  SESSION_VIEWS,
  type SessionView,
} from "@/lib/sessions/state";
import type { StudioSessionRow } from "@/lib/sessions/types";
import { filterParamsOf, isFiltering } from "@/lib/ui/filter-options";
import { viewHref } from "@/lib/ui/view-href";
import type { UrlFilterGroup } from "@/components/ui/url-filters";

const fr = { sessions };

export type SessionsListing = {
  // What keeps the page on its view (lib/record-lists/view.ts).
  params: Record<string, string | null>;
  // The entry's folders, in place of the table.
  folders: React.ReactNode;
  // Folders or table.
  toggle: React.ReactNode;
  // « Liste », first of the filters.
  filters: UrlFilterGroup[];
  table: TableLists;
};

/**
 * A list of sessions with its tabs (À venir, À compléter, Terminées, Toutes,
 * in the URL, Toutes first; Ibé, 06/11/2026, Sacha 08/12/2026), its filters,
 * its search and its empty states: the menu's page, an artist's tab, a
 * project's section. `scope`: the artist or project it is opened from (its
 * column hidden, « Nouvelle session » with it already chosen). `listing`:
 * the menu's page alone, with its lists and folders (Sacha, 31/12/2026).
 */
export function SessionsView({
  rows,
  error,
  view,
  filters,
  path,
  canCreate,
  scope,
  pageAction,
  listing,
}: {
  rows: StudioSessionRow[];
  error: boolean;
  view: SessionView;
  filters: SessionFilters;
  path: string;
  canCreate: boolean;
  scope?: { artistId: string } | { projectId: string };
  // The menu's page action, at the end of the tabs' line in the new style
  // (Sessions' SectionFrame `toolsAction`).
  pageAction?: React.ReactNode;
  listing?: SessionsListing;
}) {
  const t = fr.sessions;
  if (error) return <FormMessage kind="error">{t.loadError}</FormMessage>;
  // The list comes latest first; what is ahead reads soonest first.
  const filtered = rows.filter((s) => matchesSession(s, filters));
  const ofView = rows.filter((s) => inSessionView(s.state, view));
  const inView = filtered.filter((s) => inSessionView(s.state, view));
  const visible = view === "upcoming" ? inView.toReversed() : inView;
  const create = canCreate ? (
    <SessionFormButton
      size={scope ? "sm" : "lg"}
      variant={scope ? "outline" : "default"}
      artistId={scope && "artistId" in scope ? scope.artistId : undefined}
      projectId={scope && "projectId" in scope ? scope.projectId : undefined}
    />
  ) : null;

  if (rows.length === 0 && !listing)
    return (
      <EmptyState
        icon={IconSliders}
        title={
          scope
            ? "artistId" in scope
              ? t.empty.artist
              : t.empty.project
            : t.empty.title
        }
        body={
          scope
            ? t.empty.linkedBody
            : create
              ? t.empty.body
              : t.empty.bodyReadOnly
        }
        action={create}
      />
    );

  const vue = view === DEFAULT_SESSION_VIEW ? null : view;
  const empty = isFiltering(filters) ? (
    <EmptyState
      icon={IconSliders}
      title={t.filters.empty}
      body={t.filters.emptyBody}
    />
  ) : (
    <EmptyState
      icon={IconSliders}
      title={
        view === "toReport"
          ? t.empty.toReport
          : view === "done"
            ? t.empty.done
            : t.empty.upcoming
      }
      body={t.empty.viewBody}
    />
  );

  return (
    <DataTableViews
      label={t.views.label}
      action={scope ? create : listing?.toggle}
      pageAction={pageAction}
      views={
        listing?.folders
          ? []
          : SESSION_VIEWS.map((value) => ({
              href: viewHref(path, {
                ...listing?.params,
                ...filterParamsOf(filters),
                vue: value === DEFAULT_SESSION_VIEW ? null : value,
              }),
              label: t.views[value],
              count: filtered.filter((s) => inSessionView(s.state, value))
                .length,
              current: view === value,
            }))
      }
    >
      <SessionsList
        sessions={visible}
        door={
          scope
            ? "artistId" in scope
              ? { kind: "artist", artistId: scope.artistId }
              : { kind: "project", projectId: scope.projectId }
            : { kind: "sessions" }
        }
        hide={
          scope ? ("artistId" in scope ? "artists" : "projects") : undefined
        }
        filters={
          listing?.folders ? undefined : (
            <UrlFilters
              path={path}
              params={{ ...listing?.params, vue }}
              groups={[
                ...(listing?.filters ?? []),
                ...sessionFilterGroups(
                  ofView,
                  filters,
                  scope && ("artistId" in scope ? "artiste" : "projet"),
                ),
              ]}
            />
          )
        }
        empty={empty}
        folders={listing?.folders}
        lists={listing?.table}
      />
    </DataTableViews>
  );
}
