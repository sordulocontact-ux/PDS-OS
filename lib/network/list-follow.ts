import "server-only";

import { can, type Access } from "@/lib/auth/access";
import { loadDeals } from "@/lib/deals/queries";
import { isClosedStage } from "@/lib/deals/types";
import type { ContactRecipient } from "@/lib/network/list-contact";
import type { ListContactDeal } from "@/lib/network/list-follow-types";
import { withPrivateDetails } from "@/lib/network/private-details";
import type { ContactLastContact } from "@/lib/network/sheet-types";
import { personName } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";

// What a list's follow-up page reads beside the list itself (Ibé,
// 30/11/2026), always with the viewer's session: RLS decides what comes
// back, and a read that comes back empty simply shows nothing.

/**
 * The manager of each artist of the Catalogue: Catalogue › Contacts, role
 * « manager », linked to a contact of the Réseau (`artist_contacts.contact_id`,
 * written by `set_contact_managed_artists`). Only who reads the artists'
 * contacts (manage_catalog) gets any: for the others it reads empty.
 * Artist id → manager's contact id (the first when there are several).
 */
export async function loadArtistManagers(
  artistIds: string[],
): Promise<Map<string, string>> {
  if (artistIds.length === 0) return new Map();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("artist_contacts")
    .select("artist_id, contact_id, is_primary")
    .eq("role", "manager")
    .in("artist_id", artistIds)
    .not("contact_id", "is", null)
    .order("is_primary", { ascending: false });
  if (error) console.error("loadArtistManagers:", error.message);
  const managers = new Map<string, string>();
  for (const row of data ?? [])
    if (row.contact_id && !managers.has(row.artist_id))
      managers.set(row.artist_id, row.contact_id);
  return managers;
}

const REACH_SELECT =
  "id, kind, name, email, phone, tiktok_handle, artist_id, private_owner_person_id";

const kindOf = (value: string) =>
  value === "organization" ? ("organization" as const) : ("person" as const);

/**
 * What « Contacter » writes with (lib/network/list-contact-actions.ts): each
 * live contact's name and coordinates, and the manager linked to her artist
 * with his, read with the sender's session through the Réseau's own path
 * (`withPrivateDetails`): a private contact whose coordinates the sender may
 * not read has no address here, a manager she may not read is none. Null
 * when the contacts cannot be read.
 */
export async function loadListContactReach(
  contactIds: string[],
): Promise<Map<string, ContactRecipient> | null> {
  const ids = [...new Set(contactIds)];
  if (ids.length === 0) return new Map();
  const supabase = await createClient();
  const { data: raw, error } = await supabase
    .from("network_contacts")
    .select(REACH_SELECT)
    .in("id", ids)
    .is("archived_at", null);
  if (error) {
    console.error("loadListContactReach:", error.message);
    return null;
  }
  const { rows } = await withPrivateDetails(supabase, raw);
  const managerOf = await loadArtistManagers(
    rows.flatMap((r) => (r.artist_id ? [r.artist_id] : [])),
  );
  const managerIds = [...new Set(managerOf.values())];
  const { data: rawManagers, error: managersError } = managerIds.length
    ? await supabase
        .from("network_contacts")
        .select(REACH_SELECT)
        .in("id", managerIds)
        .is("archived_at", null)
    : { data: [], error: null };
  if (managersError)
    console.error("loadListContactReach managers:", managersError.message);
  const { rows: managerRows } = await withPrivateDetails(
    supabase,
    rawManagers ?? [],
  );
  const managers = new Map(managerRows.map((m) => [m.id, m]));
  const reach = new Map<string, ContactRecipient>();
  for (const row of rows) {
    const managerId = row.artist_id ? managerOf.get(row.artist_id) : undefined;
    const manager = managerId ? managers.get(managerId) : undefined;
    reach.set(row.id, {
      contactId: row.id,
      name: row.name,
      kind: kindOf(row.kind),
      pictureUrl: null,
      email: row.email,
      phone: row.phone,
      tiktok: row.tiktok_handle,
      manager: manager
        ? {
            id: manager.id,
            name: manager.name,
            kind: kindOf(manager.kind),
            pictureUrl: null,
            email: manager.email,
          }
        : null,
    });
  }
  return reach;
}

/**
 * The deal each person of a list is in: the one where she is the
 * counterpart, or the artist of a music deal. The open one first (the
 * latest moved), else the latest signed; an abandoned deal is not shown.
 * `canCreate`: the viewer may open a deal (the form decides again).
 */
export async function loadListDeals(
  access: Access,
  contacts: { id: string; artistId: string | null }[],
): Promise<{ byContact: Map<string, ListContactDeal>; canCreate: boolean }> {
  const { deals } = await loadDeals(access);
  const byContact = new Map<string, ListContactDeal>();
  for (const contact of contacts) {
    const mine = deals.filter(
      (d) =>
        d.stage !== "abandoned" &&
        (d.counterpartId === contact.id ||
          (contact.artistId !== null && d.artistId === contact.artistId)),
    );
    const deal = mine.find((d) => !isClosedStage(d.stage)) ?? mine[0];
    if (deal)
      byContact.set(contact.id, {
        id: deal.id,
        stage: deal.stage,
        agreementStatus: deal.agreementStatus,
        outcome: deal.outcome,
      });
  }
  return {
    byContact,
    canCreate:
      can(access, "validate") ||
      can(access, "pilot_projects") ||
      can(access, "open_deals"),
  };
}

/**
 * The last time someone contacted this person, among the lists the viewer
 * reads (RLS on `network_lists`): who, when, in which list. Null when no
 * list the viewer reads records one.
 */
export async function loadLastContact(
  contactId: string,
  viewerPersonId: string | null,
): Promise<ContactLastContact | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("network_list_contacts")
    .select(
      "contacted_at, contacted_by, list:network_lists!inner(id, name), contacted:people!network_list_contacts_contacted_by_fkey(first_name, last_name)",
    )
    .eq("contact_id", contactId)
    .not("contacted_at", "is", null)
    .order("contacted_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) console.error("loadLastContact:", error.message);
  if (!data?.contacted_at || !data.list) return null;
  return {
    at: data.contacted_at,
    you: viewerPersonId !== null && data.contacted_by === viewerPersonId,
    by: data.contacted
      ? personName(data.contacted.first_name, data.contacted.last_name)
      : null,
    listId: data.list.id,
    listName: data.list.name,
  };
}
