"use client";

import { SessionsTable } from "@/components/sessions/sessions-table";
import { SearchableList } from "@/components/ui/searchable-list";
import { UrlGroupBy } from "@/components/ui/url-group-by";
import { masterPage } from "@/lib/i18n/fr/master-page";
import { sessions } from "@/lib/i18n/fr/sessions";
import type { SessionDoor } from "@/lib/sessions/door";
import { DEFAULT_SESSION_VIEW, type SessionView } from "@/lib/sessions/state";
import { sessionGroupParam, type SessionGroup } from "@/lib/sessions/group";
import type { StudioSessionRow } from "@/lib/sessions/types";

const fr = { masterPage, sessions };

// Sessions with an instant search on studio, engineer, artists, projects,
// and « Grouper » beside it (by state or by month, kept in the URL with the
// tab).
export function SessionsList({
  sessions: rows,
  path,
  view,
  groupBy,
  door,
  hide,
  empty,
}: {
  sessions: StudioSessionRow[];
  // The page's address and its tab, kept when the grouping changes.
  path: string;
  view: SessionView;
  groupBy: SessionGroup;
  door: SessionDoor;
  hide?: "artists" | "projects";
  empty?: React.ReactNode;
}) {
  const t = fr.sessions.search;
  const g = fr.sessions.group;
  return (
    <SearchableList
      items={rows}
      searchText={(s) => [
        fr.masterPage.sessions.kinds[s.kind],
        s.studio,
        s.engineer,
        ...s.artists.map((a) => a.name),
        ...s.projects.map((p) => p.name),
        ...s.titles.map((m) => m.title),
      ]}
      label={t.label}
      placeholder={t.placeholder}
      noResult={t.noResult}
      empty={empty}
      filters={
        <UrlGroupBy
          path={path}
          params={{ vue: view === DEFAULT_SESSION_VIEW ? null : view }}
          paramKey="grouper"
          label={g.label}
          noneLabel={g.none}
          options={[
            { value: sessionGroupParam("state") ?? "", label: g.state },
            { value: sessionGroupParam("month") ?? "", label: g.month },
          ]}
          current={sessionGroupParam(groupBy)}
        />
      }
    >
      {(visible) => (
        <SessionsTable
          sessions={visible}
          door={door}
          hide={hide}
          groupBy={groupBy}
        />
      )}
    </SearchableList>
  );
}
