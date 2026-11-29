"use client";

import Link from "next/link";

import { navItemActiveClass, navItemClass } from "@/components/shell/nav-item";
import { CountBadge } from "@/components/ui/count-badge";
import { LinkPendingReporter } from "@/components/ui/navigation-progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { moduleFrame } from "@/lib/i18n/fr/module-frame";
import { shell } from "@/lib/i18n/fr/shell";
import type { NavItem } from "@/lib/ui/nav-items";
import { cn } from "@/lib/utils";

const fr = { shell, moduleFrame };

/**
 * One page of the main navigation (NavLinks): its icon and name, or its
 * icon alone with the name in a tooltip when the column is collapsed.
 * `count`: access requests waiting (Équipe, which then opens on them);
 * `mine`: the reader's « À vous » (Travail).
 */
export function NavLink({
  item,
  active,
  count,
  mine,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  count: number;
  mine: number;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const t = fr.shell.nav;
  const Icon = item.icon;
  const label = item.disabled
    ? `${item.label} — ${t.comingSoon}`
    : count > 0
      ? `${item.label}, ${t.pendingMembers(count)}`
      : mine > 0
        ? `${item.label}, ${fr.moduleFrame.mine(mine)}`
        : item.label;

  const link = (
    <Link
      href={
        count > 0 && !item.disabled ? `${item.href}?status=pending` : item.href
      }
      onClick={item.disabled ? (event) => event.preventDefault() : onNavigate}
      aria-current={active ? "page" : undefined}
      aria-disabled={item.disabled}
      aria-label={
        collapsed || item.disabled || count > 0 || mine > 0 ? label : undefined
      }
      className={cn(
        navItemClass,
        "relative",
        collapsed && "justify-center px-0",
        active && navItemActiveClass,
        item.disabled &&
          "cursor-not-allowed text-[color:var(--nav-fg-muted)] hover:bg-transparent",
      )}
    >
      <Icon className="size-5 shrink-0 modern:size-4.5" aria-hidden />
      {!collapsed && item.label}
      {!collapsed && count > 0 && (
        <CountBadge count={count} className="ml-auto" />
      )}
      {mine > 0 && (
        <CountBadge
          count={mine}
          size="sm"
          className={collapsed ? "absolute top-0.5 right-1.5" : "ml-auto"}
        />
      )}
      <LinkPendingReporter />
    </Link>
  );

  return (
    <li>
      {collapsed ? (
        <Tooltip>
          <TooltipTrigger render={link} />
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      ) : (
        link
      )}
    </li>
  );
}
