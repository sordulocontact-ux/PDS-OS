"use client";

import { PersonPickerField } from "@/components/network/person-picker-field";
import type { ContributorRole } from "@/lib/catalog/master/rules";
import { masterPage } from "@/lib/i18n/fr/master-page";
import { NETWORK_ROLE_OF } from "@/lib/legal/people-facts";
import {
  listNetworkPeople,
  type NetworkPersonOption,
} from "@/lib/network/people-actions";

const fr = { masterPage };

/** Who a credit names (Sacha, 05/10/2026): a person of the Réseau (the
 * credit then created linked), added to it, or only a name. `onPick`: the
 * person chosen, so the form takes their roles from the Réseau. `load`:
 * shared by the rows of one form (usePickerLoad). */
export function ContributorPersonField({
  defaultName,
  defaultContactId,
  roles,
  onPick,
  load = () => listNetworkPeople(),
  fieldPrefix = "",
  error,
  suggestIds,
}: {
  defaultName: string | null;
  defaultContactId: string | null;
  // The credit's roles: a contact added from here takes them in the Réseau.
  roles: ContributorRole[];
  onPick?: (option: NetworkPersonOption | null, name: string) => void;
  load?: (fresh?: boolean) => Promise<NetworkPersonOption[]>;
  // Several on one form (« Nouveau titre »): their own input names.
  fieldPrefix?: string;
  error?: string;
  // The people already on the object (a son's artists and credits): listed
  // first (CLAUDE.md « Formulaires » 1).
  suggestIds?: readonly string[];
}) {
  // The object's people first, then the rest of the Réseau: never only
  // them (Sacha, 17/12/2026: « il faut qu'on en mette plus »).
  const first = new Set(suggestIds ?? []);
  const ordered =
    first.size === 0
      ? load
      : (fresh?: boolean) =>
          load(fresh).then((list) => [
            ...list.filter((o) => first.has(o.id)),
            ...list.filter((o) => !first.has(o.id)),
          ]);
  return (
    <PersonPickerField<NetworkPersonOption>
      refName={`${fieldPrefix}contactId`}
      nameName={`${fieldPrefix}name`}
      legend={fr.masterPage.credits.person}
      required
      load={ordered}
      defaultRef={defaultContactId}
      defaultName={defaultName}
      createRoles={[...new Set(roles.map((role) => NETWORK_ROLE_OF[role]))]}
      refOfContact={(id) => id}
      onPick={onPick}
      error={error}
    />
  );
}
