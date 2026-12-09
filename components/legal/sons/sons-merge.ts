import type { SonsRead } from "@/components/legal/sons/sons-dictate";
import type { SonCard } from "@/lib/legal/intake/sons";
import { normalizeSearch } from "@/lib/utils/search";

/** PO's reading (« Dicter ou coller ») merged into the sons: a person
 * already there takes the roles read and the words; anyone else is a new
 * card. `filled`: how many people PO read. */
export function mergeRead(
  sons: SonCard[],
  read: SonsRead,
): { sons: SonCard[]; filled: number } {
  let filled = 0;
  const next = sons.map((son) => {
    const people = [...son.people];
    for (const item of read[son.masterId] ?? []) {
      filled += 1;
      const at = people.findIndex(
        (p) =>
          !p.removed && normalizeSearch(p.name) === normalizeSearch(item.name),
      );
      if (at >= 0) {
        const p = people[at];
        if (p.kind === "guest") continue;
        people[at] = {
          ...p,
          roles: [...new Set([...p.roles, ...item.roles])],
          quote: item.quote,
        };
      } else
        people.push({
          key: `added:${normalizeSearch(item.name)}`,
          kind: "added",
          name: item.name,
          contactId: null,
          roles: item.roles,
          itemIds: [],
          quote: item.quote,
        });
    }
    return { ...son, people };
  });
  return { sons: next, filled };
}
