import {
  IconBoxArchive,
  IconFolderOpen,
  IconNodes,
  IconUnorderedList,
} from "nucleo-sharp-essential";

import { LiveViewLink } from "@/components/archive/live-view-link";
import { FormMessage } from "@/components/auth/form-message";
import { UrlFilters, type UrlFilterGroup } from "@/components/ui/url-filters";
import { AddAllToListButton } from "@/components/network/folders/add-all-to-list-button";
import { FamilyFilter } from "@/components/network/folders/family-filter";
import { NetworkFolders } from "@/components/network/folders/network-folders";
import { NetworkList } from "@/components/network/network-list";
import { NewContactButton } from "@/components/network/new-contact-button";
import { EmptyState } from "@/components/shell/empty-state";
import { PageContainer } from "@/components/shell/page-container";
import { PageHeader } from "@/components/shell/page-header";
import { SectionFrame } from "@/components/shell/section-frame";
import { DataTableViews } from "@/components/ui/data-table";
import { ViewToggle } from "@/components/ui/view-toggle";
import { archiveFilterGroup } from "@/lib/archive/filter";
import { isArchivedView } from "@/lib/archive/types";
import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { fr } from "@/lib/i18n/fr";
import { networkFolders } from "@/lib/i18n/fr/network-folders";
import { loadContactProjectTitles } from "@/lib/network/contact-projects";
import {
  categoryOfParams,
  contactsOfCategory,
  rolesHeldInCategory,
} from "@/lib/network/categories";
import { listNetworkListOptions, listNetworkLists } from "@/lib/network/lists";
import { listNetworkContacts } from "@/lib/network/queries";
import {
  asNetworkDomain,
  asNetworkRelation,
  asNetworkView,
  inDomain,
  inView,
  NETWORK_DOMAIN_KEYS,
  NETWORK_RELATIONS,
  NETWORK_VIEWS,
  type NetworkContactRow,
} from "@/lib/network/types";
import {
  filterParamsOf,
  filterValues,
  isFiltering,
} from "@/lib/ui/filter-options";
import { viewHref } from "@/lib/ui/view-href";
import { normalizeSearch } from "@/lib/utils/search";

export const metadata = { title: `${fr.network.title} · ${fr.app.name}` };

/**
 * The network (MVP "Réseau simple"): every person and organization PDS works
 * with, shared by the whole team. It opens on its folders (Ibé, 30/11/2026):
 * the lists and one category per métier; a button switches to the table and
 * back (Sacha, 09/12/2026: a way to see the Réseau, not one of its filters).
 * A category (`?metier=`) is the table filtered, as « Tout », « Personnes »
 * and « Organisations » are (`?tab=`, the table's own views), then
 * « Filtres » by métier, relation type and city (tickets
 * « Retour PO / Réseau » of 10 and 11/10/2026). The search of the entry
 * looks in the whole network. The director also sees the archive, without
 * folders.
 */
export default async function NetworkPage({
  searchParams,
}: PageProps<"/app/network">) {
  const access = await requireApproved();
  const t = fr.network;
  const params = await searchParams;
  const canArchive = can(access, "archive_records");
  const archived = canArchive && isArchivedView(params.view);
  const tabParam = asNetworkView(params.tab);
  // A category is a family of métiers (`?famille=`, then `?metier=` or
  // `?statut=` inside it); the old addresses still work: `?metier=<role>`
  // opens its family on that métier, the spotted artists too.
  const category = archived
    ? null
    : (categoryOfParams(params) ??
      (tabParam === "spotted"
        ? { id: "artists" as const, scope: { status: "spotted" as const } }
        : null));
  const categoryId = category?.id ?? null;
  const scope = category?.scope ?? {};
  const tab = categoryId ? null : tabParam;
  // Several values per filter: any of them.
  const domain = filterValues(params.domain).flatMap(
    (value) => asNetworkDomain(value) ?? [],
  );
  const relation = filterValues(params.relation).flatMap(
    (value) => asNetworkRelation(value) ?? [],
  );
  const city = filterValues(params.city).map(normalizeSearch);
  const canWrite = can(access, "manage_network") && !archived;
  // Filters and the « Tout » tab keep the table; the entry shows folders.
  const filtering = isFiltering({
    domain,
    relation,
    city: filterValues(params.city),
  });
  const folders =
    !archived && !categoryId && !tab && params.tab !== "all" && !filtering;
  const [all, projectsOf, lists, listItems] = await Promise.all([
    listNetworkContacts(archived),
    loadContactProjectTitles(),
    // « Ajouter à une liste » on the people ticked (Ibé, 18/11/2026).
    canWrite ? listNetworkListOptions() : null,
    folders ? listNetworkLists() : null,
  ]);
  const projects = Object.fromEntries(
    [...projectsOf].map(([id, list]) => [id, list.map((p) => p.title)]),
  );
  const newButton = canWrite ? <NewContactButton /> : null;

  if (!all)
    return (
      <PageContainer>
        <PageHeader title={t.title} description={t.description} />
        <FormMessage kind="error">{t.loadError}</FormMessage>
      </PageContainer>
    );

  const filtered = all.filter(
    (c) =>
      (domain.length === 0 || domain.some((d) => inDomain(c.roles, d))) &&
      (relation.length === 0 ||
        relation.some((r) => c.relations.includes(r))) &&
      (city.length === 0 ||
        (!!c.city && city.includes(normalizeSearch(c.city)))),
  );
  // A category: its contacts, under the same filters.
  const inCategory = categoryId
    ? new Set(contactsOfCategory(all, categoryId, scope).map((c) => c.id))
    : null;
  const scoped = inCategory
    ? filtered.filter((c) => inCategory.has(c.id))
    : filtered;
  const contacts = tab ? scoped.filter((c) => inView(c, tab)) : scoped;
  const categoryName = categoryId
    ? fr.network.folders.families[categoryId]
    : "";
  const action = (
    <div className="flex flex-wrap gap-2">
      {categoryId && lists && (
        <AddAllToListButton
          lists={lists}
          contactIds={contactsOfCategory(all, categoryId, scope).map(
            (c) => c.id,
          )}
          categoryName={
            scope.role ? fr.network.folders.roles[scope.role] : categoryName
          }
        />
      )}
      {all.length > 0 && newButton}
    </div>
  );
  const view = archived ? "archived" : null;
  const chosen = {
    domain,
    relation,
    city: filterValues(params.city),
  };
  const filters = filterParamsOf(chosen);
  const ofTab = (tab ? all.filter((c) => inView(c, tab)) : all).filter(
    (c) => !inCategory || inCategory.has(c.id),
  );
  // No row: the archive, the filters, the tab or the network is empty.
  const empty = archived ? (
    <EmptyState
      icon={IconBoxArchive}
      title={fr.records.archivedEmpty.contact}
      body={fr.records.archivedEmptyBody}
      action={
        <LiveViewLink href={viewHref(routes.network, { tab, ...filters })} />
      }
    />
  ) : filtering ? (
    <EmptyState
      icon={IconNodes}
      title={t.emptyFilterTitle}
      body={t.emptyFilterBody}
    />
  ) : categoryId ? (
    <EmptyState
      icon={IconNodes}
      title={t.emptyViewTitle(categoryName)}
      body={t.emptyViewBody}
    />
  ) : tab ? (
    <EmptyState
      icon={IconNodes}
      title={t.emptyViewTitle(t.views[tab])}
      body={t.emptyViewBody}
    />
  ) : (
    <EmptyState
      icon={IconNodes}
      title={t.emptyTitle}
      body={t.emptyBody}
      action={newButton}
    />
  );

  return (
    <SectionFrame
      title={categoryId ? categoryName : t.title}
      description={categoryId ? undefined : t.description}
      action={action}
      toolsAction
      // A category is a page under the Réseau: « Réseau › Managers ».
      list={!categoryId}
      parent={
        categoryId
          ? { label: fr.shell.nav.network, href: routes.network }
          : undefined
      }
      badge={
        categoryId && (
          <span className="text-body-md text-[color:var(--text-tertiary)] tabular-nums">
            {contactsOfCategory(all, categoryId, scope).length}
          </span>
        )
      }
    >
      {all.length === 0 && !archived && !canArchive ? (
        <EmptyState
          icon={IconNodes}
          title={t.emptyTitle}
          body={t.emptyBody}
          action={newButton}
        />
      ) : (
        <DataTableViews
          label={t.viewsLabel}
          // A category draws its own head, with the action in it.
          pageAction={categoryId ? undefined : action}
          action={
            // Folders or table: not in the archive, nor inside a category.
            !archived &&
            !categoryId && (
              <ViewToggle
                label={networkFolders.view.label}
                options={[
                  {
                    href: routes.network,
                    label: (
                      <ViewIcon
                        icon={IconFolderOpen}
                        label={networkFolders.view.folders}
                      />
                    ),
                    current: folders,
                  },
                  {
                    href: folders
                      ? viewHref(routes.network, { tab: "all" })
                      : viewHref(routes.network, {
                          tab: tab ?? "all",
                          ...filters,
                        }),
                    label: (
                      <ViewIcon
                        icon={IconUnorderedList}
                        label={networkFolders.view.table}
                      />
                    ),
                    current: !folders,
                  },
                ]}
              />
            )
          }
          views={
            // The table's own views: none over the folders.
            categoryId || folders
              ? []
              : [
                  {
                    href: viewHref(routes.network, {
                      tab: archived ? null : "all",
                      view,
                      ...filters,
                    }),
                    label: t.views.all,
                    count: filtered.length,
                    current: tab === null && !folders,
                  },
                  ...NETWORK_VIEWS.filter((key) => key !== "spotted").map(
                    (key) => ({
                      href: viewHref(routes.network, {
                        tab: key,
                        view,
                        ...filters,
                      }),
                      label: t.views[key],
                      count: filtered.filter((c) => inView(c, key)).length,
                      current: tab === key,
                    }),
                  ),
                ]
          }
        >
          {all.length === 0 ? (
            empty
          ) : (
            <NetworkList
              contacts={contacts}
              projects={projects}
              rights={{
                canEdit: can(access, "manage_network"),
                canArchive,
                archived,
              }}
              lists={lists}
              folders={
                folders && (
                  <NetworkFolders
                    contacts={all}
                    lists={
                      listItems && !listItems.error ? listItems.lists : null
                    }
                    canCreateList={canWrite}
                  />
                )
              }
              searchLabel={folders ? networkFolders.searchAll : undefined}
              filters={
                folders ? undefined : (
                  <>
                    {categoryId && (
                      <FamilyFilter
                        family={categoryId}
                        roles={rolesHeldInCategory(all, categoryId)}
                        role={scope.role ?? null}
                        status={scope.status ?? null}
                        params={filters}
                      />
                    )}
                    <UrlFilters
                      path={routes.network}
                      params={{
                        tab: tab ?? (params.tab === "all" ? "all" : null),
                        famille: categoryId,
                        metier: scope.role ?? null,
                        statut: scope.status ?? null,
                      }}
                      groups={[
                        ...filterGroups(ofTab, chosen, !categoryId),
                        ...(canArchive ? [archiveFilterGroup(archived)] : []),
                      ]}
                    />
                  </>
                )
              }
              empty={empty}
            />
          )}
        </DataTableViews>
      )}
    </SectionFrame>
  );
}

// A view of the toggle: its icon, named for who does not see it.
function ViewIcon({
  icon: Icon,
  label,
}: {
  icon: typeof IconFolderOpen;
  label: string;
}) {
  return (
    <>
      <Icon aria-hidden className="size-4" />
      <span className="sr-only">{label}</span>
    </>
  );
}

// The filters' choices: only what some contact of the tab holds, in the
// lists' order; cities by their first spelling, case and accents aside.
function filterGroups(
  contacts: NetworkContactRow[],
  current: { domain: string[]; relation: string[]; city: string[] },
  // Not inside a family: its own filter (FamilyFilter) is the métier's.
  withDomain: boolean,
): UrlFilterGroup[] {
  const t = fr.network;
  const cities = new Map<string, string>();
  for (const c of contacts)
    if (c.city && !cities.has(normalizeSearch(c.city)))
      cities.set(normalizeSearch(c.city), c.city);
  return [
    ...(withDomain
      ? [
          {
            key: "domain",
            label: t.filters.domainLabel,
            allLabel: t.filters.domainAll,
            options: NETWORK_DOMAIN_KEYS.filter((key) =>
              contacts.some((c) => inDomain(c.roles, key)),
            ).map((key) => ({ value: key, label: t.filters.domains[key] })),
            current: current.domain,
          },
        ]
      : []),
    {
      key: "relation",
      label: t.filters.relationLabel,
      allLabel: t.filters.relationAll,
      options: NETWORK_RELATIONS.filter((key) =>
        contacts.some((c) => c.relations.includes(key)),
      ).map((key) => ({ value: key, label: t.relationsPlural[key] })),
      current: current.relation,
    },
    {
      key: "city",
      label: t.filters.cityLabel,
      allLabel: t.filters.cityAll,
      options: [...cities.values()]
        .sort((a, b) => a.localeCompare(b, "fr"))
        .map((value) => ({ value, label: value })),
      current: current.city,
    },
  ];
}
