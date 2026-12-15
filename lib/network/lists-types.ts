// Lists of contacts of the Réseau (Ibé, 18/11/2026; migration
// 20261120160101_network_lists.sql): shared by the server and the client.

/** Each person's follow-up (Ibé, 30/11/2026): not contacted yet, contacted
 * (by whom and when), replied (his green tick). */
export const NETWORK_LIST_REPLIES = [
  "to_contact",
  "contacted",
  "replied",
] as const;
export type NetworkListReply = (typeof NETWORK_LIST_REPLIES)[number];

export const asNetworkListReply = (value: string): NetworkListReply =>
  NETWORK_LIST_REPLIES.find((r) => r === value) ?? "to_contact";

/** The follow-up asked for in a list's URL (?suivi=), null for everyone.
 * Here and not beside the filter: the page (server) calls it. */
export const asFollowFilter = (value: unknown): NetworkListReply | null =>
  NETWORK_LIST_REPLIES.find((reply) => reply === value) ?? null;

/** One click on the follow-up: the next state, then back to the start. */
export const nextNetworkListReply = (
  reply: NetworkListReply,
): NetworkListReply =>
  reply === "to_contact"
    ? "contacted"
    : reply === "contacted"
      ? "replied"
      : "to_contact";

/** How many people of a list stand in each state. */
export type NetworkListCounts = Record<NetworkListReply, number>;

export function countNetworkListReplies(
  replies: readonly NetworkListReply[],
): NetworkListCounts {
  const counts: NetworkListCounts = { to_contact: 0, contacted: 0, replied: 0 };
  for (const reply of replies) counts[reply] += 1;
  return counts;
}

/** For its author alone, shared and waiting for the direction, validated. */
export type NetworkListState = "private" | "toValidate" | "validated";

export function networkListStateOf(list: {
  shared: boolean;
  validatedAt: string | null;
}): NetworkListState {
  if (!list.shared) return "private";
  return list.validatedAt ? "validated" : "toValidate";
}

/** The tabs of « Mes listes ». */
export const NETWORK_LIST_VIEWS = ["mine", "shared"] as const;
export type NetworkListView = (typeof NETWORK_LIST_VIEWS)[number];

export const asNetworkListView = (value: unknown): NetworkListView | null =>
  NETWORK_LIST_VIEWS.find((v) => v === value) ?? null;

export const networkListRoutes = {
  lists: "/app/network/lists",
  list: (id: string) => `/app/network/lists/${id}`,
  // The project form, pre-filled with the list's artists.
  project: (id: string) => `/app/network/lists/${id}/project`,
};

import type { NetworkListLook } from "@/lib/network/list-look";

type Person = { personId: string; name: string };

/** A row of « Mes listes ». */
export type NetworkListItem = {
  id: string;
  name: string;
  state: NetworkListState;
  owner: Person;
  // Its live contacts, by name, and their ids in the same order.
  contactNames: string[];
  contactIds: string[];
  replied: number;
  // How many stand in each state of the follow-up.
  counts: NetworkListCounts;
  // Its icon, or its picture (Ibé, 09/12/2026).
  look: NetworkListLook;
  updatedAt: string;
};

/** A list the viewer may add people to (« Ajouter à une liste »). */
export type NetworkListOption = {
  id: string;
  name: string;
  state: NetworkListState;
};

/** A person of a list, with its follow-up: who contacted her and when
 * (null while « to contact », and for a contact nobody recorded). */
export type NetworkListMember = {
  contactId: string;
  reply: NetworkListReply;
  contactedBy: Person | null;
  contactedAt: string | null;
};

export type NetworkListDetail = {
  id: string;
  name: string;
  shared: boolean;
  state: NetworkListState;
  owner: Person;
  look: NetworkListLook;
  members: NetworkListMember[];
};
