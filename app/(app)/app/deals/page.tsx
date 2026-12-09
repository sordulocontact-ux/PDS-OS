import { IconScale } from "nucleo-sharp-essential";
import { notFound } from "next/navigation";

import { FormMessage } from "@/components/auth/form-message";
import { DealsList } from "@/components/deals/deals-list";
import { NewDealButton } from "@/components/deals/new-deal-button";
import { EmptyState } from "@/components/shell/empty-state";
import { SectionFrame } from "@/components/shell/section-frame";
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
} from "@/lib/deals/filters";
import { dealProjectHeads } from "@/lib/deals/list-groups";
import { loadNewDealOptions } from "@/lib/deals/new-deal-options";
import { loadDealProjectSchedules } from "@/lib/deals/project-schedules";
import { loadDeals } from "@/lib/deals/queries";
import { loadDealWork } from "@/lib/deals/work";
import { deals as t } from "@/lib/i18n/fr/deals";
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
  const { deals, error } = await loadDeals(access);
  const [options, schedules] = await allInOrder([
    loadNewDealOptions(
      access,
      new Set(
        deals.flatMap((d) =>
          d.participationId && d.stage !== "abandoned"
            ? [d.participationId]
            : [],
        ),
      ),
    ),
    loadDealProjectSchedules(deals.map((d) => d.projectId)),
  ]);
  const today = todayInParis();
  const projectHeads = dealProjectHeads(deals, schedules, today);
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
  const action = options ? <NewDealButton options={options} /> : null;

  return (
    <SectionFrame
      title={focus ? t.myTitle : t.title}
      description={focus ? t.myDescription : t.description}
      action={action}
      toolsAction={deals.length > 0}
    >
      {error && <FormMessage kind="error">{t.loadError}</FormMessage>}
      {deals.length === 0 ? (
        <EmptyState icon={IconScale} title={t.emptyTitle} body={t.emptyBody} />
      ) : (
        <DataTableViews
          label={t.views.label}
          pageAction={action}
          views={views.map((v) => ({
            href: viewHref(routes.deals, {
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
            filters={
              <UrlFilters
                path={routes.deals}
                params={{ vue: view === first ? null : view }}
                groups={dealFilterGroups(ofView, filters).filter(
                  // A closed tab holds one stage: no stage filter there.
                  // Only one's own deals: no « Négocié par » (Ibé 30/11).
                  (g) =>
                    (g.key !== "etape" ||
                      view === "todo" ||
                      view === "open" ||
                      view === "follow-up") &&
                    (g.key !== "negociateur" || !deals.every((d) => d.mine)),
                )}
              />
            }
            empty={
              filtering ? (
                <EmptyState
                  icon={IconScale}
                  title={t.filtersEmpty}
                  body={t.filtersEmptyBody}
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
