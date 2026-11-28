import { can, type Access } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import { settings as settingsText } from "@/lib/i18n/fr/settings";
import { shell } from "@/lib/i18n/fr/shell";
import { shortcuts as shortcutsText } from "@/lib/i18n/fr/shortcuts";
import type { QuickAction } from "@/lib/shell/quick-actions";
import { FINANCE_SECTIONS } from "@/lib/ui/finance-sections";
import { NAV_ITEMS, navItemAllowed } from "@/lib/ui/nav-items";
import {
  SETTINGS_SECTIONS,
  settingsPagesFor,
} from "@/lib/ui/settings-sections";

/**
 * What a member may give a shortcut of their own (Paramètres › Raccourcis
 * clavier, Sacha 28/11/2026: « des raccourcis pour tout »): the creations
 * (a new project, then the « + »'s), every page of the sidebar, Finance's
 * sections and Paramètres' pages. Read from those lists, never written
 * here: a page added to the sidebar can be given a shortcut at once.
 * Filtered by the reader's rights as the sidebar is; the pages and the RLS
 * still decide.
 */
export const TARGET_GROUPS = [
  "create",
  "pages",
  "finance",
  "settings",
] as const;

export type TargetGroup = (typeof TARGET_GROUPS)[number];

export type ShortcutTarget = {
  // `create:<action>`, `create:project`, `go:<href>`.
  id: string;
  group: TargetGroup;
  label: string;
  // A « + » action opens its window; otherwise the page opens.
  action?: QuickAction;
  href?: string;
};

export function shortcutTargets(
  access: Access,
  quickActions: readonly QuickAction[],
): ShortcutTarget[] {
  const create: ShortcutTarget[] = [
    ...(can(access, "create_projects")
      ? [
          {
            id: "create:project",
            group: "create" as const,
            label: shortcutsText.targets.newProject,
            href: routes.projectsNew,
          },
        ]
      : []),
    ...quickActions.map((action) => ({
      id: `create:${action}`,
      group: "create" as const,
      label: shell.quickCreate.actions[action],
      action,
    })),
  ];
  const pages = NAV_ITEMS.filter(
    (item) =>
      !item.disabled &&
      (!item.adminOnly || can(access, "administer")) &&
      navItemAllowed(item, access.permissions),
  ).map((item) => page("pages", item.label, item.href));
  const finance = can(access, "read_finance")
    ? FINANCE_SECTIONS.map((section) =>
        page("finance", section.label, section.href),
      )
    : [];
  const settings = settingsPagesFor(can(access, "administer")).map((key) =>
    page("settings", settingsText.pages[key], SETTINGS_SECTIONS[key].href),
  );
  // One target per page: Finance's overview is the sidebar's Finance.
  const seen = new Set<string>();
  return [...create, ...pages, ...finance, ...settings].filter((target) => {
    if (seen.has(target.id)) return false;
    seen.add(target.id);
    return true;
  });
}

function page(group: TargetGroup, label: string, href: string): ShortcutTarget {
  return { id: `go:${href}`, group, label, href };
}
