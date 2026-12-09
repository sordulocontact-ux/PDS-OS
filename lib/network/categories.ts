// The Réseau's categories (ticket « Réseau : entrée par dossiers », Ibé,
// 30/11/2026): one per métier, calculated from the contacts' roles, never
// stored. Client-safe and pure, so the page and the tests share it.

import {
  inView,
  NETWORK_ROLES,
  type NetworkContactRow,
  type NetworkRole,
} from "@/lib/network/types";

/** A métier holding fewer contacts than this is gathered in « Autres ». */
export const MIN_CATEGORY_SIZE = 2;

export const SPOTTED_CATEGORY = "spotted";
export const OTHER_CATEGORY = "other";

/** A category's id: a role, the spotted artists, or the small ones together. */
export type NetworkCategoryId =
  NetworkRole | typeof SPOTTED_CATEGORY | typeof OTHER_CATEGORY;

export type NetworkCategory = {
  id: NetworkCategoryId;
  contacts: NetworkContactRow[];
};

export function asNetworkCategoryId(value: unknown): NetworkCategoryId | null {
  if (value === SPOTTED_CATEGORY || value === OTHER_CATEGORY) return value;
  return NETWORK_ROLES.find((role) => role === value) ?? null;
}

const ofRole = (contacts: NetworkContactRow[], role: NetworkRole) =>
  contacts.filter((c) => c.roles.includes(role));

/**
 * The tiles of the entry: every métier with at least two contacts, the
 * biggest first, « Artistes repérés » second, and the métiers with a single
 * contact gathered in « Autres » (last). No empty category.
 */
export function networkCategories(
  contacts: NetworkContactRow[],
): NetworkCategory[] {
  const byRole = NETWORK_ROLES.map((role) => ({
    id: role,
    contacts: ofRole(contacts, role),
  })).filter((category) => category.contacts.length > 0);
  const big = byRole
    .filter((category) => category.contacts.length >= MIN_CATEGORY_SIZE)
    .sort((a, b) => b.contacts.length - a.contacts.length);
  const small = byRole.filter(
    (category) => category.contacts.length < MIN_CATEGORY_SIZE,
  );
  const spotted = {
    id: SPOTTED_CATEGORY,
    contacts: contacts.filter((c) => inView(c, "spotted")),
  } satisfies NetworkCategory;
  const other = {
    id: OTHER_CATEGORY,
    contacts: [...new Set(small.flatMap((category) => category.contacts))],
  } satisfies NetworkCategory;
  return [
    ...big.slice(0, 1),
    ...(spotted.contacts.length > 0 ? [spotted] : []),
    ...big.slice(1),
    ...(other.contacts.length > 0 ? [other] : []),
  ];
}

/** The contacts a category holds: any role opens its own, even a small one
 * (a link made by hand), « Autres » is what the tiles gather there. */
export function contactsOfCategory(
  contacts: NetworkContactRow[],
  id: NetworkCategoryId,
): NetworkContactRow[] {
  if (id === SPOTTED_CATEGORY) return contacts.filter((c) => inView(c, id));
  if (id === OTHER_CATEGORY)
    return (
      networkCategories(contacts).find((c) => c.id === OTHER_CATEGORY)
        ?.contacts ?? []
    );
  return ofRole(contacts, id);
}
