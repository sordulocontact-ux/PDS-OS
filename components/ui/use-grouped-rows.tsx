"use client";

import type { ReactNode } from "react";

import {
  DataTableGroupFold,
  DataTableGroupRow,
} from "@/components/ui/data-table";
import { useFoldedGroups } from "@/components/ui/use-folded-groups";

export type RowGroup<T> = { key: string; label: string; rows: T[] };

/**
 * A DataTable's rows under foldable headings (« Grouper », Sessions studio,
 * Sacha 08/12/2026): each group is a `DataTableGroupRow` holding a
 * `DataTableGroupFold` (a button that says `aria-expanded`, the group's
 * count beside its name), its rows right under it, in the same table so the
 * columns stay aligned from one group to the next. Returns the body's
 * children as a flat list (the sort reads the rows the body renders, a
 * fragment would hide them) and the rows shown, folded groups left out, in
 * the order of the page: what a side sheet's ↑ ↓ go through.
 *
 * Headings stay where they are when a column is sorted and the rows sort
 * inside each group (table-sort.tsx). A group with no row is not drawn.
 * `columns`: every column of the table, hidden ones included. `renderRow`
 * gives each row its own `key`. Keys of `groups` must differ from one
 * grouping to the other (`state:planned`, `month:2026-12`).
 */
export function useGroupedRows<T>({
  groups,
  columns,
  renderRow,
}: {
  groups: RowGroup<T>[];
  columns: number;
  renderRow: (row: T, shownIndex: number) => ReactNode;
}): { nodes: ReactNode[]; shown: T[] } {
  const { isOpen, toggle } = useFoldedGroups<string>();
  const nodes: ReactNode[] = [];
  const shown: T[] = [];
  for (const group of groups) {
    if (group.rows.length === 0) continue;
    const open = isOpen(group.key);
    nodes.push(
      <DataTableGroupRow key={`group:${group.key}`} columns={columns}>
        <DataTableGroupFold
          label={group.label}
          count={group.rows.length}
          open={open}
          onToggle={() => toggle(group.key)}
        />
      </DataTableGroupRow>,
    );
    if (!open) continue;
    for (const row of group.rows) {
      nodes.push(renderRow(row, shown.length));
      shown.push(row);
    }
  }
  return { nodes, shown };
}
