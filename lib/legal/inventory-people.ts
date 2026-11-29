// Personnes of the État des lieux: one row per person, not one per role and
// per title (« Karl Mixe » four times for two roles on two titles). Pure.

import type { FactStatus } from "@/lib/facts/types";
import type { LegalFact } from "@/lib/legal/types";
import { normalizeSearch } from "@/lib/utils/search";

const WORST: Record<FactStatus, number> = {
  missing: 2,
  to_confirm: 1,
  known: 0,
};

/** A title's person facts, with the title they come from. */
export type TitledPeopleFacts = { title: string; facts: LegalFact[] };

const isPersonRow = (fact: LegalFact) =>
  fact.key.startsWith("person-") || fact.key.startsWith("performer-");

/**
 * Merges the rows of a same person (same name, same kind: credited person or
 * catalog artist) across roles and titles: roles joined, titles listed when
 * there are several, the title tag kept only when it is the single title.
 * The row keeps the first row's gesture (Réseau add / link applies to every
 * credit of that name already) and the least settled status. Rows that are
 * not a person (« no credit » of a title) stay as they are.
 */
export function mergePeopleFacts(byTitle: TitledPeopleFacts[]): LegalFact[] {
  const order: Array<LegalFact | string> = [];
  const merged = new Map<
    string,
    { facts: LegalFact[]; titles: string[]; roles: string[] }
  >();
  for (const { title, facts } of byTitle)
    for (const fact of facts) {
      if (!isPersonRow(fact)) {
        order.push(fact);
        continue;
      }
      const kind = fact.key.startsWith("person-") ? "person" : "performer";
      const id = `${kind}|${normalizeSearch(fact.label)}`;
      let entry = merged.get(id);
      if (!entry) {
        entry = { facts: [], titles: [], roles: [] };
        merged.set(id, entry);
        order.push(id);
      }
      entry.facts.push(fact);
      if (!entry.titles.includes(title)) entry.titles.push(title);
      if (fact.detail && !entry.roles.includes(fact.detail))
        entry.roles.push(fact.detail);
    }
  return order.map((item) => {
    if (typeof item !== "string") return item;
    const { facts, titles, roles } = merged.get(item)!;
    const first = facts.find((f) => f.action) ?? facts[0]!;
    const worst = facts.reduce((a, b) =>
      WORST[b.status] > WORST[a.status] ? b : a,
    );
    const several = titles.length > 1;
    return {
      ...first,
      key: first.key,
      detail:
        [roles.join(", "), several ? titles.join(", ") : null]
          .filter(Boolean)
          .join(" · ") || null,
      status: worst.status,
      statusLabel: worst.statusLabel,
      group: several ? undefined : first.group,
    };
  });
}
