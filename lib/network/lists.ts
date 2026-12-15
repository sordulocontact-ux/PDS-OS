import "server-only";

import { trackedCache } from "@/lib/projects/live-deps";
import {
  asNetworkListIcon,
  type NetworkListLook,
} from "@/lib/network/list-look";
import { signNetworkPictures } from "@/lib/network/pictures";

import {
  asNetworkListReply,
  countNetworkListReplies,
  networkListStateOf,
  type NetworkListDetail,
  type NetworkListItem,
  type NetworkListOption,
} from "@/lib/network/lists-types";
import { personName } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";

// Lists of contacts of the Réseau (Ibé, 18/11/2026), read with the viewer's
// session: RLS gives a private list to its author alone and a shared one to
// every active member. A list holds contact ids only: the contacts are read
// apart, under their own rules (a private contact's coordinates never come
// through a list). An archived contact is kept but neither shown nor
// counted.

type Owner = { first_name: string | null; last_name: string | null } | null;

const LIST_SELECT =
  "id, name, shared, validated_at, icon, image_path, owner_person_id, updated_at, owner:people!network_lists_owner_person_id_fkey(first_name, last_name), network_list_contacts(contact_id, reply, contacted_by, contacted_at, contacted:people!network_list_contacts_contacted_by_fkey(first_name, last_name))";

const ownerOf = (id: string, owner: Owner) => ({
  personId: id,
  name: owner ? personName(owner.first_name, owner.last_name) : "",
});

const lookOf = (
  row: { icon: string | null; image_path: string | null },
  signed: Map<string, string>,
): NetworkListLook => ({
  icon: asNetworkListIcon(row.icon),
  imageUrl: row.image_path ? (signed.get(row.image_path) ?? null) : null,
});

/** Every list the viewer reads, most recently changed first. */
export async function listNetworkLists(): Promise<{
  lists: NetworkListItem[];
  error: boolean;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("network_lists")
    .select(LIST_SELECT)
    .order("updated_at", { ascending: false });
  if (error) {
    console.error("listNetworkLists:", error.message);
    return { lists: [], error: true };
  }
  const ids = [
    ...new Set(
      data.flatMap((l) => l.network_list_contacts.map((c) => c.contact_id)),
    ),
  ];
  const { data: contacts, error: contactsError } = ids.length
    ? await supabase
        .from("network_contacts")
        .select("id, name")
        .in("id", ids)
        .is("archived_at", null)
    : { data: [], error: null };
  if (contactsError)
    console.error("listNetworkLists contacts:", contactsError.message);
  const names = new Map((contacts ?? []).map((c) => [c.id, c.name]));
  const signed = await signNetworkPictures(
    data.flatMap((l) => (l.image_path ? [l.image_path] : [])),
  );
  return {
    error: false,
    lists: data.map((l) => {
      const live = l.network_list_contacts.filter((c) =>
        names.has(c.contact_id),
      );
      const byName = [...live].sort((a, b) =>
        (names.get(a.contact_id) ?? "").localeCompare(
          names.get(b.contact_id) ?? "",
          "fr",
        ),
      );
      const counts = countNetworkListReplies(
        live.map((c) => asNetworkListReply(c.reply)),
      );
      return {
        id: l.id,
        name: l.name,
        state: networkListStateOf({
          shared: l.shared,
          validatedAt: l.validated_at,
        }),
        owner: ownerOf(l.owner_person_id, l.owner),
        contactNames: byName.map((c) => names.get(c.contact_id) ?? ""),
        contactIds: byName.map((c) => c.contact_id),
        replied: counts.replied,
        counts,
        look: lookOf(l, signed),
        updatedAt: l.updated_at,
      };
    }),
  };
}

/** The lists people can be added to (« Ajouter à une liste »): every list
 * the viewer reads, for who manages the Réseau (theirs, and the shared). */
export async function listNetworkListOptions(): Promise<NetworkListOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("network_lists")
    .select("id, name, shared, validated_at")
    .order("updated_at", { ascending: false });
  if (error) console.error("listNetworkListOptions:", error.message);
  return (data ?? []).map((l) => ({
    id: l.id,
    name: l.name,
    state: networkListStateOf({
      shared: l.shared,
      validatedAt: l.validated_at,
    }),
  }));
}

/** One list and its people with their reply; null when not readable. */
export const getNetworkList = trackedCache(async function getNetworkList(
  id: string,
): Promise<NetworkListDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("network_lists")
    .select(LIST_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    // A malformed id reads as « not found ».
    if (error.code !== "22P02") console.error("getNetworkList:", error.message);
    return null;
  }
  if (!data) return null;
  const signed = await signNetworkPictures(
    data.image_path ? [data.image_path] : [],
  );
  return {
    id: data.id,
    name: data.name,
    shared: data.shared,
    state: networkListStateOf({
      shared: data.shared,
      validatedAt: data.validated_at,
    }),
    owner: ownerOf(data.owner_person_id, data.owner),
    look: lookOf(data, signed),
    members: data.network_list_contacts.map((c) => ({
      contactId: c.contact_id,
      reply: asNetworkListReply(c.reply),
      contactedBy:
        c.contacted_by && c.contacted
          ? ownerOf(c.contacted_by, c.contacted)
          : null,
      contactedAt: c.contacted_at,
    })),
  };
});
