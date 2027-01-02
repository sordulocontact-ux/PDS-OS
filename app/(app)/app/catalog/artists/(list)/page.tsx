import { IconBoxArchive, IconMicrophone } from "nucleo-sharp-essential";
import Link from "next/link";

import { FormMessage } from "@/components/auth/form-message";
import { ArtistListViews } from "@/components/catalog/artist-list-views";
import { ArtistsList } from "@/components/catalog/artists-list";
import { NewArtistButton } from "@/components/catalog/new-artist-button";
import { EmptyState } from "@/components/shell/empty-state";
import { SectionFrame } from "@/components/shell/section-frame";
import { AddRecordsButton } from "@/components/record-lists/add-records-button";
import { RecordFolders } from "@/components/record-lists/record-folders";
import { RecordListMenu } from "@/components/record-lists/record-list-menu";
import { FoldersToggle } from "@/components/ui/folders-toggle";
import { LiveViewLink } from "@/components/archive/live-view-link";
import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { UrlFilters, type UrlFilterGroup } from "@/components/ui/url-filters";
import { archiveFilterGroup } from "@/lib/archive/filter";
import { isArchivedView } from "@/lib/archive/types";
import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import {
  filterParamOf,
  filterParamsOf,
  filterValues,
} from "@/lib/ui/filter-options";
import { viewHref } from "@/lib/ui/view-href";
import {
  loadRosterProgress,
  rosterProgressOf,
} from "@/lib/catalog/artist-progress-load";
import { listArtists } from "@/lib/catalog/queries";
import { isArtistRelation, type ArtistListItem } from "@/lib/catalog/types";
import { fr } from "@/lib/i18n/fr";
import { canConvertSelection } from "@/lib/projects/collective-rules";
import { listRecordLists } from "@/lib/record-lists/queries";
import {
  inListView,
  listFilterGroup,
  listPageViewOf,
} from "@/lib/record-lists/view";

export const metadata = {
  title: `${fr.catalog.artists.title} · ${fr.app.name}`,
};

const TITLE_FILTERS = ["with", "without"] as const;
type TitleFilter = (typeof TITLE_FILTERS)[number];

// Several choices: any of them (with and without = every artist).
const hasTitles = (artist: ArtistListItem, filters: TitleFilter[]) =>
  filters.length === 0 ||
  filters.some((filter) => artist.masterCount > 0 === (filter === "with"));

export default async function ArtistsPage({
  searchParams,
}: PageProps<"/app/catalog/artists">) {
  const access = await requireApproved();
  const t = fr.catalog.artists;
  const canArchive = can(access, "archive_records");
  const params = await searchParams;
  // The archive is the director's: anyone else always sees live artists.
  const archived = canArchive && isArchivedView(params.view);
  // No filter = every artist ("Tous").
  const relation = isArtistRelation(params.relation) ? params.relation : null;
  const titles = TITLE_FILTERS.filter((value) =>
    filterValues(params.titles).includes(value),
  );
  // One read for the tab counts and the rows: the roster stays small. Where
  // the projects stand: every launched project's journeys, read once.
  const [{ artists: roll, error }, roster, { lists }] = await Promise.all([
    listArtists({ archived }),
    loadRosterProgress(),
    listRecordLists("artist"),
  ]);
  // The page's own folders: the launched projects, by title.
  const progress = new Map(
    roll.map((a) => [a.id, rosterProgressOf(a.projectIds, roster)]),
  );
  const projectsOf = (id: string) => progress.get(id)?.ongoing ?? [];
  const projects = new Map<string, { title: string; count: number }>();
  for (const { id } of roll)
    for (const p of projectsOf(id))
      projects.set(p.projectId, {
        title: p.title,
        count: (projects.get(p.projectId)?.count ?? 0) + 1,
      });
  const view = listPageViewOf(params, lists, [...projects.keys()]);
  const list = view.list;
  const inside =
    list?.name ?? (view.folder ? projects.get(view.folder)?.title : undefined);
  const all = roll.filter((a) =>
    inListView(
      view,
      lists,
      a.id,
      projectsOf(a.id).map((p) => p.projectId),
    ),
  );
  // The tabs count what the filters keep.
  const filtered = all.filter((a) => hasTitles(a, titles));
  const counts = {
    all: filtered.length,
    signed: filtered.filter((a) => a.relation === "signed").length,
    collaboration: filtered.filter((a) => a.relation === "collaboration")
      .length,
  };
  const ofTab = relation ? all.filter((a) => a.relation === relation) : all;
  const artists = ofTab
    .filter((a) => hasTitles(a, titles))
    .map((a) => ({ ...a, ...rosterProgressOf(a.projectIds, roster) }));
  const options = roll.map((a) => ({
    id: a.id,
    label: a.name,
    detail: fr.catalog.relation.labels[a.relation],
    pictureUrl: a.pictureUrl,
  }));
  const canCreate = can(access, "manage_catalog") && !archived;
  // No row: the archive, the filter, the tab or the roster is empty.
  const empty =
    archived && titles.length === 0 ? (
      <EmptyState
        icon={IconBoxArchive}
        title={fr.records.archivedEmpty.artist}
        body={fr.records.archivedEmptyBody}
        action={<LiveViewLink href={viewHref(routes.artists, { relation })} />}
      />
    ) : titles.length > 0 ? (
      <EmptyState
        icon={IconMicrophone}
        title={t.filtersEmpty}
        body={t.filtersEmptyBody}
      />
    ) : list && roll.length > 0 && all.length === 0 ? (
      <EmptyState
        icon={IconMicrophone}
        title={fr.recordLists.empty("artist")}
      />
    ) : relation ? (
      <EmptyState
        icon={IconMicrophone}
        title={t.filteredEmpty[relation]}
        body={t.filteredEmptyBody}
        action={canCreate ? <NewArtistButton /> : null}
      />
    ) : (
      <EmptyState
        icon={IconMicrophone}
        title={t.emptyTitle}
        body={canCreate ? t.emptyBody : t.emptyBodyReadOnly}
        action={canCreate ? <NewArtistButton /> : null}
      />
    );

  const action = list ? (
    <div className="flex flex-wrap gap-2">
      {/* A collective made from its artists (lot 5 of docs/pds-mic-plan.md). */}
      {all.length > 0 && canConvertSelection(access, list.owner.personId) && (
        <Link
          href={routes.projectsNewFromSelection(list.id)}
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          <ButtonRoll>{fr.recordLists.createProject}</ButtonRoll>
        </Link>
      )}
      <AddRecordsButton kind="artist" list={list} options={options} />
      <RecordListMenu kind="artist" list={list} />
    </div>
  ) : canCreate && roll.length > 0 ? (
    <NewArtistButton />
  ) : null;
  // What keeps the page on its view, for its tabs and filters.
  const kept = { ...view.params, ...filterParamsOf({ listes: view.inLists }) };

  return (
    <SectionFrame
      title={inside ?? t.title}
      parent={inside ? { label: t.title, href: routes.artists } : undefined}
      description={inside ? undefined : t.subtitle}
      action={action}
      toolsAction
    >
      {error ? (
        <FormMessage kind="error">{t.loadError}</FormMessage>
      ) : (
        <>
          {roster.error && (
            <FormMessage kind="error">{t.progressError}</FormMessage>
          )}
          <ArtistListViews
            relation={relation}
            counts={counts}
            archived={archived}
            filters={{ ...kept, titles: filterParamOf(titles) }}
            pageAction={action}
            folders={view.mode === "folders"}
            toggle={
              !archived &&
              !inside && (
                <FoldersToggle
                  words={fr.recordLists.view}
                  folders={view.mode === "folders"}
                  foldersHref={routes.artists}
                  tableHref={viewHref(routes.artists, { affichage: "tableau" })}
                />
              )
            }
          >
            {roll.length === 0 ? (
              empty
            ) : (
              <ArtistsList
                artists={artists}
                // Within a relation filter, it goes without saying.
                showRelation={relation === null}
                rights={{
                  canEdit: can(access, "manage_catalog"),
                  canArchive,
                  archived,
                }}
                lists={
                  archived
                    ? undefined
                    : { kind: "artist", lists, current: list }
                }
                folders={
                  view.mode === "folders" && (
                    <RecordFolders
                      kind="artist"
                      lists={lists}
                      options={options}
                      // A project of one artist is that artist: no folder.
                      own={[...projects]
                        .filter(([, p]) => p.count > 1)
                        .map(([value, p]) => ({
                          value,
                          name: p.title,
                          meta: fr.recordLists.count("artist", p.count),
                        }))
                        .sort((a, b) => a.name.localeCompare(b.name, "fr"))}
                    />
                  )
                }
                filters={
                  view.mode === "folders" ? undefined : (
                    <UrlFilters
                      path={routes.artists}
                      params={{ ...view.params, relation }}
                      groups={[
                        ...listFilterGroup(view, lists),
                        ...filterGroups(ofTab, titles),
                        ...(canArchive && !inside
                          ? [archiveFilterGroup(archived)]
                          : []),
                      ]}
                    />
                  )
                }
                empty={empty}
              />
            )}
          </ArtistListViews>
        </>
      )}
    </SectionFrame>
  );
}

// Only the choices some artist of the tab holds.
function filterGroups(
  artists: ArtistListItem[],
  current: TitleFilter[],
): UrlFilterGroup[] {
  const t = fr.catalog.artists.filters;
  return [
    {
      key: "titles",
      label: t.titlesLabel,
      allLabel: t.titlesAll,
      options: TITLE_FILTERS.filter((value) =>
        artists.some((a) => hasTitles(a, [value])),
      ).map((value) => ({ value, label: t.titles[value] })),
      current,
    },
  ];
}
