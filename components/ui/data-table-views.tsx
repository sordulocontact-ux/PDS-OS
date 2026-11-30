import type { ReactNode } from "react";

import { ListViewsProvider } from "@/components/ui/list-views";
import { SegmentedLinks } from "@/components/ui/segmented-control";
import { TabBar, type TabBarItem } from "@/components/ui/tab-bar";
import { cn } from "@/lib/utils";

// Views of a table as tabs with their counts (docs/DESIGN.md § 4,
// « Onglets »), above the table or its empty state: the tabs stay when a
// view has no row. Views in the URL (href) or filtered in place (onSelect).
// `action`: a secondary filter or a button at the end of the bar. With a
// single view and no action, only the table is shown. `segmented` (Finance's
// new style, after the proto, Sacha 15/11/2026): the views as a compact
// segmented filter on the action's line, no rule under them. In the new style
// of the whole app (docs/STYLE-FINANCE-PARTOUT.md § 6.2) views are always
// segmented, in the URL or filtered in place; the classic style keeps the
// tabs.
export function DataTableViews({
  label,
  views,
  action,
  pageAction,
  segmented = false,
  children,
}: {
  label: string;
  views: TabBarItem[];
  action?: ReactNode;
  // The page's own action, at the end of the views' line in the new style
  // (SectionFrame `toolsAction`): the page's header shows it in the classic
  // style.
  pageAction?: ReactNode;
  segmented?: boolean;
  children: ReactNode;
}) {
  if (views.length < 2 && !action && !pageAction) return children;
  // The new style: the views as segments, links or buttons alike (Projets
  // filters in place, Sacha 30/11/2026: it was the only list left on the
  // classic tabs), the page's action at the end of their line.
  const segments = views.length > 1 && (
    <SegmentedLinks
      label={label}
      options={views.map((v) => {
        const text =
          v.count === undefined ? (
            v.label
          ) : (
            <>
              {v.label}
              <span className="text-[color:var(--text-tertiary)] tabular-nums">
                {v.count}
              </span>
            </>
          );
        return v.href !== undefined
          ? { key: v.href, href: v.href, label: text, current: v.current }
          : {
              key: v.label,
              onSelect: v.onSelect,
              label: text,
              current: v.current,
            };
      })}
    />
  );
  const actions = (action || pageAction) && (
    <div className="ml-auto flex shrink-0 items-center gap-3">
      {action}
      {pageAction && <div className="classic:hidden">{pageAction}</div>}
    </div>
  );
  // A list with a search below (`ListToolbar`) draws the views at the
  // start of its line and the action at its end, and this bar steps aside
  // (`:has`, so the server's first paint is already on one line): one line
  // of tools above the table (Sacha 30/11/2026).
  const bar = (
    <div
      data-views-bar=""
      className={cn(
        "flex flex-wrap items-center gap-3",
        !segmented && "classic:hidden",
      )}
    >
      {segments}
      {actions}
    </div>
  );
  // Handed to the search line below: the views at its start, the action
  // at its end (Sacha 30/11/2026).
  const tools =
    segments || actions
      ? {
          views: segments && (
            <div className="max-w-full classic:hidden">{segments}</div>
          ),
          action: actions && <div className="ml-auto classic:hidden">{actions}</div>,
        }
      : null;
  const oneLine = "[&:has([data-list-toolbar])>[data-views-bar]]:hidden";
  if (segmented)
    return (
      <div className={cn("flex flex-col gap-[var(--stack-loose)]", oneLine)}>
        {bar}
        <ListViewsProvider value={tools}>{children}</ListViewsProvider>
      </div>
    );
  return (
    <div className={cn("flex flex-col gap-[var(--stack-loose)]", oneLine)}>
      {bar}
      {/* The classic style: tabs, whose rule runs the whole width, under the
          action too (Sacha, 29/10). */}
      <div className="flex flex-col-reverse gap-3 modern:hidden sm:flex-row sm:items-center sm:justify-between sm:shadow-[inset_0_-1px_0_var(--border-hairline)]">
        {views.length > 1 ? (
          <div className="min-w-0 flex-1">
            <TabBar label={label} items={views} />
          </div>
        ) : (
          <span />
        )}
        {action && (
          <div className="flex shrink-0 items-center gap-3">{action}</div>
        )}
      </div>
      <ListViewsProvider value={tools}>{children}</ListViewsProvider>
    </div>
  );
}
