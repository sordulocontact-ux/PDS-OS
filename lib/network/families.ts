// The Réseau's families of métiers (Ibé, 09/12/2026, D13: « c'est lourd », one
// tile per métier): the one table that puts every role in exactly one family.
// Client-safe and pure; a new role is a compile error here until it has one.

import { NETWORK_ROLES, type NetworkRole } from "@/lib/network/types";

/** The families, in the order of the entry. */
export const NETWORK_FAMILIES = [
  "artists",
  "music",
  "image",
  "media",
  "business",
  "structures",
  "other",
] as const;
export type NetworkFamilyId = (typeof NETWORK_FAMILIES)[number];

/** The family of each role. */
export const FAMILY_OF_ROLE: Record<NetworkRole, NetworkFamilyId> = {
  artist: "artists",
  beatmaker: "music",
  musician: "music",
  songwriter: "music",
  engineer: "music",
  producer: "music",
  art_director: "image",
  videographer: "image",
  photographer: "image",
  designer: "image",
  journalist: "media",
  influencer: "media",
  media: "media",
  manager: "business",
  lawyer: "business",
  publisher: "business",
  distributor: "business",
  label: "structures",
  studio: "structures",
  agency: "structures",
  production_company: "structures",
  company: "structures",
  other: "other",
};

/** The roles of a family, in the order of NETWORK_ROLES. */
export const rolesOfFamily = (family: NetworkFamilyId): NetworkRole[] =>
  NETWORK_ROLES.filter((role) => FAMILY_OF_ROLE[role] === family);

export function asNetworkFamilyId(value: unknown): NetworkFamilyId | null {
  return NETWORK_FAMILIES.find((family) => family === value) ?? null;
}
