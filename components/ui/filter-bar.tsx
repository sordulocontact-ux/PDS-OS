"use client";

import { Fragment } from "react";

import { Button } from "@/components/ui/button";
import type { FilterControl } from "@/components/ui/filter-control";
import { FilterPanel } from "@/components/ui/filter-panel";
import { useListViews } from "@/components/ui/list-views";
import { core } from "@/lib/i18n/fr/core";
import { cn } from "@/lib/utils";

export type { FilterControl } from "@/components/ui/filter-control";

const fr = { urlFilters: core.urlFilters };

/**
 * The filters of a list page, right after its search (`ListToolbar`): one
 * icon that opens every axis (`FilterPanel`), the same on every page (Sacha,
 * 31/12/2026: no select on the line any more), then « Effacer » once one is
 * set. Only the axes the list holds are offered; none, no button.
 */
export function FilterBar({
  filters,
  onClear,
}: {
  filters: FilterControl[];
  onClear: () => void;
}) {
  const offered = filters.filter(
    (filter) => filter.options.length > 0 || filter.values.length > 0,
  );
  if (offered.length === 0) return null;
  return (
    <>
      <FilterPanel filters={offered} />
      {offered.some((filter) => filter.values.length > 0) && (
        <Button variant="ghost" size="sm" onClick={onClear}>
          {fr.urlFilters.clear}
        </Button>
      )}
    </>
  );
}

/** One line above the table: the views handed down by `DataTableViews`
 * (list-views.tsx), the search, the filters (`FilterBar`), then the page's
 * action at the end (Sacha 30/11/2026). What looks at the list sits together
 * on the left, what acts on the right (Sacha, 31/12/2026): beside views or
 * filters the search keeps one width, so the filters stay against it; alone,
 * it takes the line. */
export function ListToolbar({
  search,
  views,
  action,
  children,
}: {
  search: React.ReactNode;
  // On a page without `DataTableViews`: its views and its action.
  views?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const list = useListViews();
  return (
    <div
      data-list-toolbar={list ? "" : undefined}
      className="flex flex-wrap items-center gap-3"
    >
      {list?.views}
      {views}
      <div
        className={cn(
          "min-w-0 flex-[1_1_12rem]",
          (list?.views || views || children) && "sm:max-w-64",
        )}
      >
        {search}
      </div>
      {/* Its own fragment: filters drawn by the page's server component
          came in beside the search as a list child without a key (React's
          warning on Contrats and Deals, 25/11/2026). */}
      <Fragment>{children}</Fragment>
      {list?.action}
      {action && <div className="ml-auto">{action}</div>}
    </div>
  );
}
