// The icon a list of the Réseau can carry instead of the default one (Ibé,
// 09/12/2026, migration 20261212110101): the keys stored in
// `network_lists.icon`, null for the default. Client-safe; the components
// that draw them are in `components/network/lists/list-icon.ts`.

export const NETWORK_LIST_ICONS = [
  "star",
  "heart",
  "microphone",
  "camera",
  "film",
  "rocket",
  "bolt",
  "handshake",
  "bookmark",
  "sparkle",
  "tag",
] as const;
export type NetworkListIcon = (typeof NETWORK_LIST_ICONS)[number];

export const asNetworkListIcon = (value: unknown): NetworkListIcon | null =>
  NETWORK_LIST_ICONS.find((icon) => icon === value) ?? null;

/** A list's look: an icon, or a picture (signed address) that replaces it. */
export type NetworkListLook = {
  icon: NetworkListIcon | null;
  imageUrl: string | null;
};
