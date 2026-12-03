import {
  IconCalendarDays,
  IconChartBarTrendUp,
  IconEnvelopeOpen,
  IconFile,
  IconFolderOpen,
  IconGear2,
  IconHandshake,
  IconHouse2,
  IconMicrophone,
  IconMoneyBillCoin,
  IconMsgs,
  IconNodes,
  IconPenWriting4,
  IconScale,
  IconSliders,
  IconSparkle3,
  IconUserSearch,
  IconUsers2,
} from "nucleo-sharp-essential";

import { IconBriefcase, IconDisc } from "@/components/icons";
import { routes, type Permission } from "@/lib/auth/redirects";
import { shell } from "@/lib/i18n/fr/shell";

const fr = { shell };

// The items of the main sidebar (Figma "Devis Sordulo", node 120:47 and
// 120:74, then the MVP's pages), in their groups (NAV_GROUPS): one source,
// used full-width and icon-only, by the ⌘K and by PO's guide. "Calendrier" gathers every visible
// project's dates (27/10/2026). "Notes" gathers the calls' reports and written notes. `disabled` keeps an item without a page visible,
// greyed (docs/DESIGN.md § 4). « PO », the assistant's page and the history
// of one's conversations with it (03/11/2026).
/**
 * The sidebar's groups (Sacha 29/11/2026, after Accordee: a few pages on
 * top, then titled groups that fold, then the app's own at the bottom):
 * `top` and `app` have no title; `app` sits at the foot of the column.
 */
export const NAV_GROUPS = ["top", "space", "label", "business", "app"] as const;
export type NavGroup = (typeof NAV_GROUPS)[number];

export type NavItem = {
  href: string;
  group: NavGroup;
  label: string;
  icon: typeof IconHouse2;
  exact?: boolean;
  // Other paths that keep the item lit (a call opened from Notes).
  alsoActiveOn?: readonly string[];
  adminOnly?: boolean;
  // Shown only to whoever holds it (Dépenses: the budget's readers), or one
  // of them (Deals: the negotiators, the direction, the project managers).
  permission?: Permission | readonly Permission[];
  disabled?: boolean;
};

// The Label's pages (the music, from the project to the catalogue) are for
// whoever works on it: the direction, the project managers, the creative
// director. The business manager and « business » negotiate: their bar keeps
// Mon espace and Business (Ibé 30/11/2026: « le plus important, c'est son
// espace Mes deals »). Comfort only: a project or an artist opened from a
// deal still shows, its page decides.
const LABEL_WORK: readonly Permission[] = [
  "manage_catalog",
  "pilot_projects",
  "view_all_projects",
  "creative_work",
];

export const NAV_ITEMS: readonly NavItem[] = [
  {
    href: routes.app,
    label: fr.shell.nav.home,
    icon: IconHouse2,
    exact: true,
    group: "top",
  },
  {
    href: routes.assistant,
    label: fr.shell.nav.po,
    icon: IconSparkle3,
    group: "top",
  },
  // Mon espace: what is the reader's own (their work, their days, their
  // notes, their e-mails), as Accordee's « Your Space ».
  {
    href: routes.work,
    label: fr.shell.nav.work,
    icon: IconBriefcase,
    group: "space",
  },
  {
    href: routes.calendar,
    label: fr.shell.nav.calendar,
    icon: IconCalendarDays,
    group: "space",
  },
  // Notes (Sacha, 27/11/2026): the calls' reports and transcripts and the
  // written notes; a call opened from there keeps it lit. The planning of the
  // calls is in the Calendrier.
  {
    href: routes.notes,
    label: fr.shell.nav.notes,
    icon: IconPenWriting4,
    alsoActiveOn: [routes.calls],
    group: "space",
  },
  // PO's mailbox (Sacha 23/11/2026): everyone reads the e-mails that are
  // theirs, the direction every one.
  {
    href: routes.mailbox,
    label: fr.shell.nav.mailbox,
    icon: IconEnvelopeOpen,
    group: "space",
  },
  // Label: the music, from the project to the catalogue.
  {
    href: routes.projects,
    label: fr.shell.nav.projects,
    icon: IconFolderOpen,
    permission: LABEL_WORK,
    group: "label",
  },
  // Studio sessions, planned and reported (retour d'Ibé du 01/11/2026).
  {
    href: routes.sessions,
    label: fr.shell.nav.sessions,
    icon: IconSliders,
    permission: LABEL_WORK,
    group: "label",
  },
  {
    href: routes.artists,
    label: fr.shell.nav.artists,
    icon: IconMicrophone,
    permission: LABEL_WORK,
    group: "label",
  },
  {
    href: routes.masters,
    label: fr.shell.nav.masters,
    icon: IconDisc,
    permission: LABEL_WORK,
    group: "label",
  },
  {
    href: routes.files,
    label: fr.shell.nav.files,
    icon: IconFile,
    permission: LABEL_WORK,
    group: "label",
  },
  // Repérage (Sacha 03/11): artists spotted on TikTok, read from a screenshot.
  {
    href: routes.labo,
    label: fr.shell.nav.labo,
    icon: IconUserSearch,
    permission: LABEL_WORK,
    group: "label",
  },
  // Business: the people, the agreements and the money.
  {
    href: routes.network,
    label: fr.shell.nav.network,
    icon: IconNodes,
    group: "business",
  },
  {
    href: routes.contracts,
    label: fr.shell.nav.contracts,
    icon: IconHandshake,
    group: "business",
  },
  // The Business module's deals (BIZ 4): the negotiators, the direction,
  // and the project managers who open the deals of their projects.
  {
    href: routes.deals,
    label: fr.shell.nav.deals,
    icon: IconScale,
    permission: ["negotiate", "validate", "pilot_projects"],
    group: "business",
  },
  // Every spend the reader may see, of the projects and the artists (BUD 3).
  {
    href: routes.expenses,
    label: fr.shell.nav.expenses,
    icon: IconMoneyBillCoin,
    permission: "read_artist_budgets",
    group: "business",
  },
  // Finance (Ibé's ticket « Cockpit Finance », 13/11/2026): the treasury,
  // the money in, the budgets; the direction and the Finance (« business »;
  // no longer the business manager, Ibé 30/11/2026).
  {
    href: routes.finance,
    label: fr.shell.nav.finance,
    icon: IconChartBarTrendUp,
    permission: "read_finance",
    group: "business",
  },
  // At the foot: the team (direction), the feedback page (the director's
  // inbox, everyone else's own feedback; sending opens the feedback window
  // instead), and Paramètres (Sacha 29/11/2026: out of the account menu,
  // into the sidebar, as Accordee's Settings).
  {
    href: routes.members,
    label: fr.shell.nav.members,
    icon: IconUsers2,
    adminOnly: true,
    group: "app",
  },
  {
    href: routes.feedback,
    label: fr.shell.nav.feedback,
    icon: IconMsgs,
    group: "app",
  },
  {
    href: routes.settings,
    label: fr.shell.nav.settings,
    icon: IconGear2,
    group: "app",
  },
] as const;

/** Whether an item is shown to whoever holds these permissions. */
export function navItemAllowed(
  item: NavItem,
  permissions: readonly Permission[],
): boolean {
  if (!item.permission) return true;
  const asked: readonly Permission[] =
    typeof item.permission === "string" ? [item.permission] : item.permission;
  return asked.some((p) => permissions.includes(p));
}
