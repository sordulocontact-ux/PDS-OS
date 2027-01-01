import type { PickGroup, PickOption } from "@/components/ui/pick-list";
import type { Member } from "@/lib/framing/related";
import { productionNeeds } from "@/lib/i18n/fr/production-needs";
import { networkRolesOf, rolesText } from "@/lib/network/types";
import { FAMILY_NETWORK_ROLES } from "@/lib/production/roles";
import type { NetworkOption, ProductionNeed } from "@/lib/production/sheet";

const t = productionNeeds.holders;
const avatar = { pictureUrl: null };

/**
 * Who may hold a position, in the order PO proposes them: the Réseau's
 * contacts whose role fits the family (« profils connus »), PDS's members,
 * then, once a name is typed, the rest of the Réseau. People already on
 * this position are left out; a person may still hold other positions.
 * Ids: "person:<uuid>" or "contact:<uuid>", as the actions read them.
 */
export function holderGroups(
  need: ProductionNeed,
  members: Member[],
  contacts: NetworkOption[],
): PickGroup[] {
  const taken = new Set(
    need.assignments.map((a) => `${a.holder.kind}:${a.holder.id}`),
  );
  const fits = new Set(FAMILY_NETWORK_ROLES[need.family]);
  const free = contacts.filter((c) => !taken.has(`contact:${c.id}`));
  const isKnown = (c: NetworkOption) => c.roles.some((r) => fits.has(r));
  const option = (c: NetworkOption): PickOption => ({
    id: `contact:${c.id}`,
    label: c.name,
    detail: rolesText(networkRolesOf(c.roles)) || null,
    avatar,
  });
  return [
    { label: t.known, options: free.filter(isKnown).map(option) },
    {
      label: t.members,
      options: members
        .filter((m) => !taken.has(`person:${m.personId}`))
        .map((m) => ({ id: `person:${m.personId}`, label: m.name, avatar })),
    },
    {
      label: t.network,
      searchOnly: true,
      options: free.filter((c) => !isKnown(c)).map(option),
    },
  ];
}
