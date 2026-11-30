"use client";

import { createContext, useContext, type ReactNode } from "react";

// The views of a list and the page's action (`DataTableViews`), handed down
// to the list's search line (`ListToolbar`): the views first, then the
// search and its filters, the action at the end, one line of tools above the
// table (Sacha, 30/11/2026). An overlay (popover, dialog) starts afresh with
// none: a search in a menu or a form never takes the page's views.
export type ListViews = { views: ReactNode; action: ReactNode } | null;

const ListViewsContext = createContext<ListViews>(null);

export function ListViewsProvider({
  value,
  children,
}: {
  value: ListViews;
  children: ReactNode;
}) {
  return <ListViewsContext value={value}>{children}</ListViewsContext>;
}

export function useListViews(): ListViews {
  return useContext(ListViewsContext);
}
