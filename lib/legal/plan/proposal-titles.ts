// The actions of each title of the plan: its publishing split, then its
// SACEM declaration, which waits for the creators' fiches, the split and
// the title's clearances (Juridique 04 and 06). The SACEM item follows the
// title's decision (PDS MIC 3, 05, lib/legal/sacem-titles.ts): a declaration
// task only when PDS has it to do; a third party's declaration is followed;
// one already done shows its proof; an unknown one is a decision to make
// (`sacem:<title>`, done once decided); none when no declaration is due.
// Pure.

import type { ContributorRole } from "@/lib/catalog/master/rules";
import { legal } from "@/lib/i18n/fr/legal";
import type { InventoryRows } from "@/lib/legal/inventory-rows";
import type { PlanItem } from "@/lib/legal/plan/proposal";
import type { TitleSacem } from "@/lib/legal/sacem-titles";

const fr = { legal };

// Roles that make someone a creator of the work (the SACEM bulletin lists
// authors, composers and arrangers).
export const CREATOR_ROLES: readonly ContributorRole[] = [
  "composer",
  "lyricist",
  "arranger",
];

const t = fr.legal.plan.items;

/** What a title's split and SACEM wait for: the fiches of the creators
 * credited on this title only, never the whole project's (audit du
 * 04/12/2026, B2: « Une personne d'un son n'est que dans ce son »,
 * docs/VISION-UX.md § 3). Mirrors legal_title_fiches_done
 * (20261206160101). */
export const TITLE_FICHES_PREFIX = "fiches:";
export const titleFichesKey = (masterId: string) =>
  `${TITLE_FICHES_PREFIX}${masterId}`;
export const masterOfFichesKey = (key: string) =>
  key.startsWith(TITLE_FICHES_PREFIX)
    ? key.slice(TITLE_FICHES_PREFIX.length)
    : null;

/** The creators credited on a title (authors, composers, arrangers). */
export const titleCreators = (rows: InventoryRows, masterId: string) =>
  (rows.creditsOf.get(masterId) ?? []).filter((c) =>
    CREATOR_ROLES.includes(c.role),
  );

export function titleItems(
  rows: InventoryRows,
  ficheMissing: (credit: { contactId: string | null }) => boolean,
  clearances: PlanItem[],
  sacem: Record<string, TitleSacem>,
): PlanItem[] {
  return rows.titles.flatMap((master): PlanItem[] => {
    const creators = titleCreators(rows, master.id);
    const afterOnboarding = creators.some(ficheMissing)
      ? [titleFichesKey(master.id)]
      : [];
    const splits: PlanItem[] =
      creators.length > 0
        ? [
            {
              key: `splits:${master.id}`,
              kind: "splits",
              masterId: master.id,
              label: t.splits(master.title),
              detail: [...new Set(creators.map((c) => c.name))].join(", "),
              why: t.splitsWhy,
              subject: master.title,
              creditIds: [],
              column: afterOnboarding.length > 0 ? "later" : "now",
              status: afterOnboarding.length > 0 ? "blocked" : "action_now",
              dependsOn: afterOnboarding,
            },
          ]
        : [];
    const waits = [
      ...afterOnboarding,
      ...splits.map((s) => s.key),
      ...clearances.filter((c) => c.masterId === master.id).map((c) => c.key),
    ];
    const formality = sacemItem(master, sacem[master.id], waits);
    return [...splits, ...formality];
  });
}

/** The title's SACEM item, as its decision says. Without a decision read
 * (no SACEM given), PDS declares, as before the decision existed. Only a
 * confirmed declaration is done (same rule as the Suivi and
 * legal_plan_item_done): a submitted one can still be refused, so it stays
 * in the plan, followed until the SACEM registers it. */
function sacemItem(
  master: { id: string; title: string },
  sacem: TitleSacem | undefined,
  waits: string[],
): PlanItem[] {
  const base = {
    kind: "formality" as const,
    masterId: master.id,
    detail: null,
    subject: master.title,
    creditIds: [],
  };
  const mode = sacem?.plan ?? "task";
  switch (mode) {
    case "none":
      return [];
    case "clarify":
      return [
        {
          ...base,
          key: `sacem:${master.id}`,
          label: t.sacemClarify(master.title),
          why: t.sacemClarifyWhy,
          column: "now",
          status: "action_now",
          dependsOn: [],
        },
      ];
    case "follow":
      return [
        {
          ...base,
          key: `formality:${master.id}`,
          label: t.sacemFollow(master.title, sacem?.thirdParty ?? null),
          why: t.sacemFollowWhy,
          column: "ongoing",
          status: "waiting_external",
          dependsOn: [],
        },
      ];
    case "proof":
      return [
        {
          ...base,
          key: `formality:${master.id}`,
          label: t.sacemProof(master.title),
          why: t.sacemProofWhy,
          column: "later",
          status: "done",
          dependsOn: [],
        },
      ];
    case "task":
      return [
        {
          ...base,
          key: `formality:${master.id}`,
          label: t.formality(master.title),
          why: t.formalityWhy,
          column: waits.length > 0 ? "later" : "now",
          status: waits.length > 0 ? "blocked" : "action_now",
          dependsOn: waits,
        },
      ];
  }
}
