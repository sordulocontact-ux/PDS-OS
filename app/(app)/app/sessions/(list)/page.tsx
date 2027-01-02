import { AddRecordsButton } from "@/components/record-lists/add-records-button";
import { RecordFolders } from "@/components/record-lists/record-folders";
import { RecordListMenu } from "@/components/record-lists/record-list-menu";
import { SessionFormButton } from "@/components/sessions/session-form-button";
import { SessionsView } from "@/components/sessions/sessions-view";
import { SectionFrame } from "@/components/shell/section-frame";
import { FoldersToggle } from "@/components/ui/folders-toggle";
import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { fr } from "@/lib/i18n/fr";
import { listRecordLists } from "@/lib/record-lists/queries";
import {
  inListView,
  listFilterGroup,
  listPageViewOf,
} from "@/lib/record-lists/view";
import { formatShortDate } from "@/lib/release/format";
import { sessionFiltersOf } from "@/lib/sessions/filters";
import { listStudioSessions } from "@/lib/sessions/queries";
import { sessionViewOf } from "@/lib/sessions/state";
import type { StudioSessionRow } from "@/lib/sessions/types";
import { filterParamsOf } from "@/lib/ui/filter-options";
import { viewHref } from "@/lib/ui/view-href";
import { allInOrder } from "@/lib/utils/parallel";

export const metadata = {
  title: `${fr.sessions.title} · ${fr.app.name}`,
};

// Sessions studio (retour d'Ibé du 01/11/2026). It opens on its folders
// (Sacha, 31/12/2026, « comme dans le Réseau »): the lists made by hand and
// one folder per engineer; then the whole table, its tabs and its filters,
// or one list, one engineer. Only the list (docs/VISION-UX.md § 3).
export default async function SessionsPage({
  searchParams,
}: PageProps<"/app/sessions">) {
  const [access, { sessions, error }, { lists }, params] = await allInOrder([
    requireApproved(),
    listStudioSessions(),
    listRecordLists("session"),
    searchParams,
  ]);
  const t = fr.sessions;
  const canCreate = can(access, "manage_sessions");
  const engineers = countBy(sessions.map((s) => s.engineer));
  const view = listPageViewOf(params, lists, [...engineers.keys()]);
  const rows = sessions.filter((s) =>
    inListView(view, lists, s.id, s.engineer ? [s.engineer] : []),
  );
  const options = sessions.map(sessionOption);
  const list = view.list;
  const action = list ? (
    <div className="flex flex-wrap gap-2">
      <AddRecordsButton kind="session" list={list} options={options} />
      <RecordListMenu kind="session" list={list} />
    </div>
  ) : canCreate && sessions.length > 0 ? (
    <SessionFormButton engineer={view.folder ?? undefined} />
  ) : null;
  const inside = list?.name ?? view.folder;
  const filters = sessionFiltersOf(params);
  return (
    <SectionFrame
      title={inside ?? t.title}
      parent={inside ? { label: t.title, href: routes.sessions } : undefined}
      description={inside ? undefined : t.subtitle}
      action={action}
      toolsAction={!error && sessions.length > 0}
    >
      <SessionsView
        pageAction={action}
        rows={rows}
        error={error}
        view={sessionViewOf(params.vue)}
        filters={filters}
        path={routes.sessions}
        canCreate={canCreate}
        listing={
          sessions.length === 0
            ? undefined
            : {
                params: {
                  ...view.params,
                  ...filterParamsOf({ listes: view.inLists }),
                },
                filters: listFilterGroup(view, lists),
                table: { kind: "session", lists, current: list },
                toggle: inside ? null : (
                  <FoldersToggle
                    words={fr.recordLists.view}
                    folders={view.mode === "folders"}
                    foldersHref={routes.sessions}
                    tableHref={viewHref(routes.sessions, {
                      affichage: "tableau",
                    })}
                  />
                ),
                folders:
                  view.mode === "folders" ? (
                    <RecordFolders
                      kind="session"
                      lists={lists}
                      options={options}
                      own={[...engineers].map(([name, count]) => ({
                        value: name,
                        name,
                        meta: fr.recordLists.count("session", count),
                      }))}
                    />
                  ) : null,
              }
        }
      />
    </SectionFrame>
  );
}

/** Each name and how many hold it, by name. */
function countBy(names: (string | null)[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const name of names)
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  return new Map([...counts].sort(([a], [b]) => a.localeCompare(b, "fr")));
}

function sessionOption(s: StudioSessionRow) {
  const kind = fr.masterPage.sessions.kinds[s.kind];
  const artists = s.artists.map((a) => a.name).join(", ");
  return {
    id: s.id,
    label: artists ? `${kind} · ${artists}` : kind,
    face: s.artists[0]?.name ?? s.studio ?? kind,
    detail: s.date ? formatShortDate(s.date) : fr.sessions.noDate,
  };
}
