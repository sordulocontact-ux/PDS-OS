"use client";

import { IconChevronDown } from "nucleo-sharp-essential";
import { usePathname } from "next/navigation";
import { useId, useState } from "react";

import { NavLink } from "@/components/shell/nav-link";
import { useWorkCount } from "@/components/shell/work-count";
import { FoldRegion } from "@/components/ui/fold-region";
import { routes, type Permission } from "@/lib/auth/redirects";
import { shell } from "@/lib/i18n/fr/shell";
import {
  NAV_GROUPS,
  NAV_ITEMS,
  navItemAllowed,
  navLabelOf,
  type NavGroup,
  type NavItem,
} from "@/lib/ui/nav-items";
import { cn } from "@/lib/utils";

const fr = { shell };

function isActive(pathname: string, href: string, exact: boolean): boolean {
  return exact
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

function itemActive(pathname: string, item: NavItem): boolean {
  return (
    isActive(pathname, item.href, item.exact ?? false) ||
    (item.alsoActiveOn ?? []).some((path) => isActive(pathname, path, false))
  );
}

// Main navigation, shared by the desktop sidebar (full-width or collapsed to
// icons, Figma "Nav1 open" / "Double sidebar") and the mobile drawer. In
// groups (Sacha 29/11/2026, after Accordee): Accueil and PO, then « Mon
// espace », « Label », « Business », whose title folds them, then Équipe,
// Retours and Paramètres, untitled, after them in the same scrolling list
// (not pinned: Sacha 29/11/2026). A group with no page for the reader is
// not shown; collapsed, a rule parts the groups and nothing folds. A group
// folds and opens by sliding (FoldRegion, as Accordee's).
// Folded groups are kept for the visit; opening one of their pages (⌘K, a
// link) unfolds it. Hiding "Équipe" is comfort only: the page itself
// requires an admin. « Travail » always opens the global Travail and
// carries the viewer's « À vous » count over every project.
export function NavLinks({
  isAdmin,
  permissions = [],
  pendingMembers = 0,
  collapsed = false,
  onNavigate,
}: {
  isAdmin: boolean;
  // The viewer's permissions: an item that asks one is shown to its holders.
  permissions?: readonly Permission[];
  pendingMembers?: number;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const workCount = useWorkCount();
  const items = NAV_ITEMS.filter(
    (item) => (!item.adminOnly || isAdmin) && navItemAllowed(item, permissions),
  ).map((item) => ({ ...item, label: navLabelOf(item, permissions) }));
  const activeGroup = items.find((item) => itemActive(pathname, item))?.group;

  const [folded, setFolded] = useState<ReadonlySet<NavGroup>>(new Set());
  // A page of a folded group opened: its group unfolds (adjusted while
  // rendering, React's « storing information from previous renders »).
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    if (activeGroup && folded.has(activeGroup))
      setFolded(new Set([...folded].filter((group) => group !== activeGroup)));
  }
  const toggle = (group: NavGroup) =>
    setFolded((current) => {
      const next = new Set(current);
      if (!next.delete(group)) next.add(group);
      return next;
    });

  const groups = NAV_GROUPS.map((group) => ({
    group,
    items: items.filter((item) => item.group === group),
  })).filter(({ items }) => items.length > 0);
  if (groups.length === 0) return null;

  return (
    <nav aria-label={fr.shell.nav.label} className="flex flex-col">
      {groups.map(({ group, items }, index) => (
        <NavGroupList
          key={group}
          group={group}
          first={index === 0}
          collapsed={collapsed}
          folded={!collapsed && folded.has(group)}
          onToggle={() => toggle(group)}
        >
          {items.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              active={itemActive(pathname, item)}
              count={item.href === routes.members ? pendingMembers : 0}
              mine={item.href === routes.work ? workCount : 0}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </NavGroupList>
      ))}
    </nav>
  );
}

/** One group of the navigation: its title, which folds it (« Mon espace »
 * ▾), then its pages; `top` and `app` have no title. */
function NavGroupList({
  group,
  first,
  collapsed,
  folded,
  onToggle,
  children,
}: {
  group: NavGroup;
  first: boolean;
  collapsed: boolean;
  folded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const listId = useId();
  const title =
    group === "top" || group === "app" ? null : fr.shell.nav.groups[group];
  return (
    <div
      className={cn(
        !first &&
          collapsed &&
          "mt-2 border-t border-[color:var(--nav-border)] pt-2",
        !first && !collapsed && !title && "pt-3",
      )}
    >
      {title && !collapsed && (
        <button
          type="button"
          aria-expanded={!folded}
          aria-controls={listId}
          onClick={onToggle}
          className="group/fold flex cursor-pointer items-center gap-1 rounded-md px-4 pt-4 pb-1 text-[length:var(--type-micro)] leading-[var(--type-micro-lh)] text-[color:var(--nav-fg-muted)] transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:text-[color:var(--nav-fg)] modern:px-3"
        >
          {title}
          <IconChevronDown
            aria-hidden
            className={cn(
              "size-3 transition-transform duration-[var(--duration-base)] ease-[var(--ease-out)] motion-reduce:transition-none",
              folded && "-rotate-90",
            )}
          />
        </button>
      )}
      <FoldRegion id={listId} open={!folded}>
        <ul
          aria-label={title ?? undefined}
          className="flex flex-col gap-1 modern:gap-0.5"
        >
          {children}
        </ul>
      </FoldRegion>
    </div>
  );
}
