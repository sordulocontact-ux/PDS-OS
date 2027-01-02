import { IconScale } from "nucleo-sharp-essential";
import { notFound } from "next/navigation";

import { FormMessage } from "@/components/auth/form-message";
import { DealsList } from "@/components/deals/deals-list";
import { NewDealButton } from "@/components/deals/new-deal-button";
import { EmptyState } from "@/components/shell/empty-state";
import { SectionFrame } from "@/components/shell/section-frame";
import { AddRecordsButton } from "@/components/record-lists/add-records-button";
import { RecordFolders } from "@/components/record-lists/record-folders";
import { RecordListMenu } from "@/components/record-lists/record-list-menu";
import { FoldersToggle } from "@/components/ui/folders-toggle";
import { DataTableViews } from "@/components/ui/data-table";
import { UrlFilters } from "@/components/ui/url-filters";
import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { negotiatesOnly, routes } from "@/lib/auth/redirects";
import {
  dealFilterGroups,
  dealFiltersOf,
  dealViewOf,
  dealViewsFor,
  inDealView,
  matchesDeal,
  NO_PROJECT_FILTER,
} from "@/lib/deals/filters";
import { dealProjectHeads } from "@/lib/deals/list-groups";
import { loadNewDealOptions } from "@/lib/deals/new-deal-options";
import { loadDealProjectSchedules } from "@/lib/deals/project-schedules";
import { loadDeals } from "@/lib/deals/queries";
import type { Deal } from "@/lib/deals/types";
import { loadDealWork } from "@/lib/deals/work";
import { deals as t } from "@/lib/i18n/fr/deals";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import { recordLists } from "@/lib/i18n/fr/record-lists";
import { dealName } from "@/lib/deals/names";
import { projectDealCounts, awaitsAccord } from "@/lib/deals/project-groups";
import { listRecordLists } from "@/lib/record-lists/queries";
import {
  inListView,
  listFilterGroup,
  listPageViewOf,
} from "@/lib/record-lists/view";
import { todayInParis } from "@/lib/insights/dates";
import { filterParamsOf, isFiltering } from "@/lib/ui/filter-options";
import { viewHref } from "@/lib/ui/view-href";
import { allInOrder } from "@/lib/utils/parallel";

export const metadata = { title: t.title };

const VIEW_LABELS = {
  todo: t.views.todo,
  open: t.views.open,
  "follow-up": t.views.followUp,
  signed: t.views.signed,
  abandoned: t.views.abandoned,
} as const;

/**
 * « Mes deals » for whoever negotiates without working on the label (Ibé
 * 30/11/2026): the same list, its first tab « À traiter » (the deals whose
 * move is his, from lib/deals/work.ts), its « Négocié par » hidden.
 *
 * Deals (BIZ 4): ONE list of the deals the reader may see — his own for a
 * negotiator, every deal for the direction, his projects' for a project
 * manager — tabs En cours / À relancer / Signés / Abandonnés, filters by
 * stage, negotiator and project, an instant search. A list only: what each
 * deal asks of the reader is in Travail and the home (one source). Every
 * tab grouped by project (PDS MIC, Ibé 02/12/2026: « un tableau de suivi
 * par projet »), each heading counting where the project's deals stand.
 */
export default async function DealsPage({
  searchParams,
}: PageProps<"/app/deals">) {
  const [access, params] = await allInOrder([requireApproved(), searchParams]);
  if (
    !can(access, "negotiate") &&
    !can(access, "validate") &&
    !can(access, "pilot_projects")
  )
    notFound();
  const [{ deals: read, error }, { lists }] = await allInOrder([
    loadDeals(access),
    listRecordLists("deal"),
  ]);
  // One folder per project, « Sans projet » last (the filter's own value).
  const folders = dealFolders(read);
  const looked = listPageViewOf(
    params,
    lists,
    folders.map((f) => f.value),
  );
  const list = looked.list;
  const folder = folders.find((f) => f.value === looked.folder);
  const inside = list?.name ?? folder?.name;
  const deals = read.filter((d) =>
    inListView(looked, lists, d.id, [d.projectId ?? NO_PROJECT_FILTER]),
  );
  const [options, schedules] = await allInOrder([
    loadNewDealOptions(access),
    loadDealProjectSchedules(read.map((d) => d.projectId)),
  ]);
  const today = todayInParis();
  const projectHeads = dealProjectHeads(read, schedules, today);
  const focus = negotiatesOnly(access.permissions);
  const views = dealViewsFor(focus);
  const view = dealViewOf(params.vue, focus);
  // The first tab is the bare path: no `vue` in its URL.
  const first = views[0];
  const todo = new Set(
    focus
      ? (await loadDealWork(access, deals, today)).map((w) => w.deal.id)
      : [],
  );
  const inView = (d: (typeof deals)[number], v: typeof view) =>
    inDealView(d, v, today, todo);
  const filters = dealFiltersOf(params);
  const filtering = isFiltering(filters);
  const filtered = deals.filter((d) => matchesDeal(d, filters));
  const ofView = deals.filter((d) => inView(d, view));
  const shown = filtered.filter((d) => inView(d, view));

  // Only whoever may open a deal has a button: a button that only says who
  // opens them was of no use (Sacha 02/12/2026).
  const records = read.map((d) => ({
    id: d.id,
    label: dealName(d),
    face: d.artistName ?? dealName(d),
    pictureUrl: d.pictureUrl,
    detail: t.stages[d.stage],
  }));
  const action = list ? (
    <div className="flex flex-wrap gap-2">
      <AddRecordsButton kind="deal" list={list} options={records} />
      <RecordListMenu kind="deal" list={list} />
    </div>
  ) : options ? (
    <NewDealButton
      options={options}
      projectId={
        folder && folder.value !== NO_PROJECT_FILTER ? folder.value : null
      }
    />
  ) : null;
  const home = focus ? t.myTitle : t.title;
  // What keeps the page on its view, for its tabs and filters.
  const kept = {
    ...looked.params,
    ...filterParamsOf({ listes: looked.inLists }),
  };

  return (
    <SectionFrame
      title={inside ?? home}
      parent={inside ? { label: home, href: routes.deals } : undefined}
      description={inside ? undefined : focus ? t.myDescription : t.description}
      action={action}
      toolsAction={read.length > 0}
    >
      {error && <FormMessage kind="error">{t.loadError}</FormMessage>}
      {read.length === 0 ? (
        <EmptyState icon={IconScale} title={t.emptyTitle} body={t.emptyBody} />
      ) : (
        <DataTableViews
          label={t.views.label}
          pageAction={action}
          action={
            !inside && (
              <FoldersToggle
                words={recordLists.view}
                folders={looked.mode === "folders"}
                foldersHref={routes.deals}
                tableHref={viewHref(routes.deals, { affichage: "tableau" })}
              />
            )
          }
          views={(looked.mode === "folders" ? [] : views).map((v) => ({
            href: viewHref(routes.deals, {
              ...kept,
              ...filterParamsOf(filters),
              vue: v === first ? null : v,
            }),
            label: VIEW_LABELS[v],
            count: filtered.filter((d) => inView(d, v)).length,
            current: v === view,
          }))}
        >
          <DealsList
            rows={shown}
            projectHeads={projectHeads}
            today={today}
            lists={{ kind: "deal", lists, current: list }}
            within={inside ? projectDealCounts(deals) : null}
            folders={
              looked.mode === "folders" && (
                <RecordFolders
                  kind="deal"
                  lists={lists}
                  options={records}
                  own={folders.map((f) => {
                    const late = read.filter((d) => {
                      if ((d.projectId ?? NO_PROJECT_FILTER) !== f.value)
                        return false;
                      const due =
                        d.dueOn ??
                        (d.projectId
                          ? schedules.get(d.projectId)?.dealsDueOn
                          : null);
                      return Boolean(due && due < today && awaitsAccord(d));
                    }).length;
                    return late ? { ...f, alert: pdsMic.lateCount(late) } : f;
                  })}
                />
              )
            }
            filters={
              looked.mode === "folders" ? undefined : (
                <UrlFilters
                  path={routes.deals}
                  params={{
                    ...looked.params,
                    vue: view === first ? null : view,
                  }}
                  groups={[
                    ...listFilterGroup(looked, lists),
                    ...dealFilterGroups(ofView, filters).filter(
                      // A closed tab holds one stage: no stage filter there.
                      // Only one's own deals: no « Négocié par » (Ibé 30/11).
                      (g) =>
                        (g.key !== "etape" ||
                          view === "todo" ||
                          view === "open" ||
                          view === "follow-up") &&
                        (g.key !== "projet" || !folder) &&
                        (g.key !== "negociateur" ||
                          !deals.every((d) => d.mine)),
                    ),
                  ]}
                />
              )
            }
            empty={
              filtering ? (
                <EmptyState
                  icon={IconScale}
                  title={t.filtersEmpty}
                  body={t.filtersEmptyBody}
                />
              ) : inside && deals.length === 0 ? (
                <EmptyState
                  icon={IconScale}
                  title={recordLists.empty("deal")}
                />
              ) : view === "todo" ? (
                <EmptyState
                  icon={IconScale}
                  title={t.todoEmptyTitle}
                  body={t.todoEmptyBody}
                />
              ) : undefined
            }
          />
        </DataTableViews>
      )}
    </SectionFrame>
  );
}

/** One folder per project, by name, where its deals stand under it. */
function dealFolders(deals: Deal[]) {
  const byProject = new Map<string, { name: string; deals: Deal[] }>();
  for (const d of deals) {
    const key = d.projectId ?? NO_PROJECT_FILTER;
    const held = byProject.get(key);
    if (held) held.deals.push(d);
    else
      byProject.set(key, {
        name: (d.projectId && d.projectTitle) || pdsMic.noProject,
        deals: [d],
      });
  }
  return [...byProject]
    .map(([value, p]) => {
      const { agreed, stopped, total } = projectDealCounts(p.deals);
      return {
        value,
        name: p.name,
        meta:
          total > stopped
            ? pdsMic.agreedOf(agreed, total - stopped)
            : recordLists.count("deal", total),
      };
    })
    .sort(
      (a, b) =>
        Number(a.value === NO_PROJECT_FILTER) -
          Number(b.value === NO_PROJECT_FILTER) ||
        a.name.localeCompare(b.name, "fr"),
    );
}
