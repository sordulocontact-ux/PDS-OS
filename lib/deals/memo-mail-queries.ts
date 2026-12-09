import "server-only";

import { dealMemoAddress } from "@/lib/email/deal-memo-address";
import { inboxEnabled } from "@/lib/email/inbox";
import { emailEnabled } from "@/lib/email/send";
import { withPrivateDetails } from "@/lib/network/private-details";
import { personName } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";

// The deal memo's circuit by e-mail (réunion avec Ibé du 18/11/2026), read
// with the user's session: the people in the loop, PO's address of the deal,
// and what the memo sent back starts from.

/** Someone in the loop of a deal's memo: a contact of the Réseau (in copy
 * of the memo sent back) or a member who reads the deal (told of each step). */
export type LoopEntry = {
  id: string;
  kind: "contact" | "member";
  // The contact or the member.
  refId: string;
  name: string;
  // A contact's address, when the reader may read it.
  email: string | null;
};

export async function loadDealLoop(dealId: string): Promise<LoopEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("deal_memo_loop")
    .select(
      "id, contact_id, person_id, member:people!deal_memo_loop_person_id_fkey(first_name, last_name)",
    )
    .eq("deal_id", dealId)
    .order("created_at");
  if (error) console.error("loadDealLoop:", error.message);
  const rows = data ?? [];
  const contactIds = rows.flatMap((r) => r.contact_id ?? []);
  const { data: contacts } = contactIds.length
    ? await supabase
        .from("network_contacts")
        .select("id, name, email, private_owner_person_id")
        .in("id", contactIds)
    : { data: [] };
  const { rows: readable } = await withPrivateDetails(supabase, contacts ?? []);
  const contactOf = new Map(readable.map((c) => [c.id, c]));
  return rows.flatMap((r): LoopEntry[] => {
    if (r.contact_id) {
      const c = contactOf.get(r.contact_id);
      return c
        ? [
            {
              id: r.id,
              kind: "contact",
              refId: c.id,
              name: c.name,
              email: c.email ?? null,
            },
          ]
        : [];
    }
    return r.person_id && r.member
      ? [
          {
            id: r.id,
            kind: "member",
            refId: r.person_id,
            name: personName(r.member.first_name, r.member.last_name),
            email: null,
          },
        ]
      : [];
  });
}

/** The members who may be put in the loop (they read the deal), for
 * whoever writes it: id → name. */
export async function loadLoopMemberOptions(
  dealId: string,
): Promise<Record<string, string>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_deal_loop_members", {
    p_deal_id: dealId,
  });
  if (error) console.error("list_deal_loop_members:", error.message);
  return Object.fromEntries((data ?? []).map((m) => [m.person_id, m.name]));
}

/** What the page says of the e-mail: PO's address of the deal (where the
 * memo is sent or forwarded), and whether PDS OS sends e-mails. */
export function dealMailSetup(dealId: string): {
  address: string | null;
  canEmail: boolean;
} {
  return {
    address: inboxEnabled() ? dealMemoAddress(dealId) : null,
    canEmail: emailEnabled(),
  };
}

/** The deal's contact a memo written by PDS is addressed to (Sacha
 * 24/11/2026: « ça doit être pré-rempli »): the counterpart, then the deal's
 * contacts, the artist's manager, the artist's own Réseau contact — the
 * first with an address, else the first whose coordinates the reader may
 * read (no address yet: written in the mail, then kept on « Enregistrer »,
 * Sacha 02/12/2026). A private contact's address stays hidden to whoever
 * may not read it, and such a contact is never offered to complete. */
export async function memoRecipientContact(deal: {
  id: string;
  counterpartId: string | null;
  artistId: string | null;
}): Promise<{ id: string; name: string; email: string | null } | null> {
  const supabase = await createClient();
  const [contacts, managers, artist] = await Promise.all([
    supabase
      .from("deal_contacts")
      .select("contact_id")
      .eq("deal_id", deal.id)
      .order("created_at"),
    deal.artistId
      ? supabase
          .from("artist_contacts")
          .select("contact_id")
          .eq("artist_id", deal.artistId)
          .eq("role", "manager")
      : null,
    deal.artistId
      ? supabase
          .from("network_contacts")
          .select("id")
          .eq("artist_id", deal.artistId)
          .is("archived_at", null)
      : null,
  ]);
  const candidates = [
    ...new Set(
      [
        deal.counterpartId,
        ...(contacts.data ?? []).map((row) => row.contact_id),
        ...(managers?.data ?? []).map((row) => row.contact_id),
        ...(artist?.data ?? []).map((row) => row.id),
      ].filter((id): id is string => Boolean(id)),
    ),
  ];
  if (candidates.length === 0) return null;
  const { data, error } = await supabase
    .from("network_contacts")
    .select("id, name, email, private_owner_person_id, archived_at")
    .in("id", candidates);
  if (error) console.error("memoRecipientContact:", error.message);
  const { rows, hidden } = await withPrivateDetails(supabase, data ?? []);
  const byId = new Map(rows.map((c) => [c.id, c]));
  const ordered = candidates.flatMap((id) => byId.get(id) ?? []);
  const found =
    ordered.find((c) => c.email) ??
    ordered.find((c) => !c.archived_at && !hidden.has(c.id));
  return found
    ? { id: found.id, name: found.name, email: found.email ?? null }
    : null;
}

/** To whom the validated memo goes back by default: the address that sent
 * the latest memo received, else the deal's contact with an address
 * (memoRecipientContact); else nobody known. */
export async function memoReplyTo(
  latestFrom: string | null,
  deal: { id: string; counterpartId: string | null; artistId: string | null },
): Promise<{
  name: string;
  email: string;
  source: "email" | "network";
} | null> {
  if (latestFrom)
    return { name: latestFrom, email: latestFrom, source: "email" };
  const contact = await memoRecipientContact(deal);
  return contact?.email
    ? { name: contact.name, email: contact.email, source: "network" }
    : null;
}
