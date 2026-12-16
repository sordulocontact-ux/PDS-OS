// The Réseau's categories (ticket « Réseau : entrée par dossiers », Ibé,
// 30/11/2026; by families since 09/12/2026): one per family of métiers,
// calculated from the contacts' roles, never stored. Client-safe and pure,
// so the page and the tests share it.

import {
  asNetworkFamilyId,
  FAMILY_OF_ROLE,
  NETWORK_FAMILIES,
  rolesOfFamily,
  type NetworkFamilyId,
} from "@/lib/network/families";
import {
  NETWORK_ROLES,
  type NetworkContactRow,
  type NetworkRole,
} from "@/lib/network/types";

/** A category's id: a family. */
export type NetworkCategoryId = NetworkFamilyId;

export type NetworkCategory = {
  id: NetworkCategoryId;
  contacts: NetworkContactRow[];
};

/** « Artistes » once open: all of them, spotted (not in the Catalogue yet),
 * or signed (an artist of the Catalogue). */
export const ARTIST_STATUSES = ["spotted", "signed"] as const;
export type ArtistStatus = (typeof ARTIST_STATUSES)[number];

export const asArtistStatus = (value: unknown): ArtistStatus | null =>
  ARTIST_STATUSES.find((status) => status === value) ?? null;

export const asNetworkCategoryId = asNetworkFamilyId;

const OTHER: NetworkCategoryId = "other";

// A contact belongs to every family one of its roles is in; one without
// any role (or only « other ») is in « Autres ».
function inFamily(contact: NetworkContactRow, family: NetworkFamilyId) {
  const known = contact.roles.filter((role) => role in FAMILY_OF_ROLE);
  return family === OTHER &&
    known.every((role) => FAMILY_OF_ROLE[role] === OTHER)
    ? true
    : known.some((role) => FAMILY_OF_ROLE[role] === family);
}

/** The tiles of the entry: the families that hold someone, in their order. */
export function networkCategories(
  contacts: NetworkContactRow[],
): NetworkCategory[] {
  return NETWORK_FAMILIES.map((id) => ({
    id,
    contacts: contacts.filter((c) => inFamily(c, id)),
  })).filter((category) => category.contacts.length > 0);
}

/** What narrows a family once open: one métier of it, or the status of the
 * artists (a family's own filter, `?metier=` and `?statut=`). */
export type CategoryScope = {
  role?: NetworkRole | null;
  status?: ArtistStatus | null;
};

/** The contacts of a family, narrowed by `scope`. */
export function contactsOfCategory(
  contacts: NetworkContactRow[],
  id: NetworkCategoryId,
  scope: CategoryScope = {},
): NetworkContactRow[] {
  const { role, status } = scope;
  return contacts.filter(
    (c) =>
      inFamily(c, id) &&
      (!role || c.roles.includes(role)) &&
      (!status ||
        (c.roles.includes("artist") &&
          (status === "spotted" ? c.artistId === null : c.artistId !== null))),
  );
}

/** The métiers of a family some of its contacts hold, for its filter. */
export function rolesHeldInCategory(
  contacts: NetworkContactRow[],
  id: NetworkCategoryId,
): NetworkRole[] {
  const held = new Set(contacts.flatMap((c) => c.roles));
  return rolesOfFamily(id).filter((role) => held.has(role));
}

/**
 * Where a Réseau address leads. `?famille=` is a family; the older
 * `?metier=<role>` still works (its family, narrowed to that métier), as do
 * `?metier=spotted` (the spotted artists) and `?metier=other`.
 */
export function categoryOfParams(params: {
  famille?: unknown;
  metier?: unknown;
  statut?: unknown;
}): { id: NetworkCategoryId; scope: CategoryScope } | null {
  const metier = typeof params.metier === "string" ? params.metier : null;
  // « Autres » has no métier to narrow to.
  const role = NETWORK_ROLES.find((r) => r === metier && r !== OTHER) ?? null;
  const family = asNetworkFamilyId(params.famille);
  if (family)
    return {
      id: family,
      scope: {
        role: role && FAMILY_OF_ROLE[role] === family ? role : null,
        status:
          family === "artists"
            ? (asArtistStatus(params.statut) ?? asArtistStatus(metier))
            : null,
      },
    };
  if (metier === "spotted")
    return { id: "artists", scope: { status: "spotted" } };
  if (metier === OTHER) return { id: OTHER, scope: {} };
  if (role) return { id: FAMILY_OF_ROLE[role], scope: { role } };
  return null;
}
