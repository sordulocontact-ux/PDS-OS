"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { linkDealContact } from "@/lib/deals/contact-actions";
import { memoRecipientContact } from "@/lib/deals/memo-mail-queries";
import { memoAddress } from "@/lib/deals/memo-mail-recipient";
import { loadDeal } from "@/lib/deals/queries";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { deals } from "@/lib/i18n/fr/deals";
import { saveNetworkContact } from "@/lib/network/actions";
import { privateDetailsOf } from "@/lib/network/private-details";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// « Enregistrer <adresse> dans le deal ? » after the memo left for an
// address the deal did not know (Sacha 02/12/2026), never silently: only
// on « Enregistrer ». The address becomes its contact's in the Réseau — the
// contact the memo is addressed to (memoRecipientContact, read again here,
// never from the browser), else a new contact linked to the deal. Whoever
// manages the Réseau only (manage_network): RLS and the private contacts'
// function decide, as for the Réseau's own form.

const t = dealMemos.circuit.mail.keep;

const keepInput = z.object({
  dealId: z.uuid(),
  email: memoAddress,
  // A new contact's name (offered from the address, corrected).
  name: z.string().trim().max(200).optional(),
});

export async function keepMemoRecipient(
  input: z.input<typeof keepInput>,
): Promise<WriteResult> {
  const access = await requireApproved();
  const p = keepInput.safeParse(input);
  if (!p.success) return { ok: false, error: deals.errors.invalid };
  if (!can(access, "manage_network"))
    return { ok: false, error: deals.errors.forbidden };
  const deal = await loadDeal(access, p.data.dealId).catch(() => null);
  if (!deal) return { ok: false, error: dealMemos.errors.memo_not_found };
  const { email } = p.data;
  const contact = await memoRecipientContact({
    id: deal.id,
    counterpartId: deal.counterpartId,
    artistId: deal.artistId,
  });

  if (!contact) {
    if (!p.data.name) return { ok: false, error: t.nameMissing };
    // The Réseau's own creation (its checks, its credits), then the deal.
    const form = new FormData();
    form.set("kind", "person");
    form.set("name", p.data.name);
    form.set("email", email);
    form.set("roles", "[]");
    form.set("relations", "[]");
    form.set("stay", "1");
    const created = await saveNetworkContact(null, form);
    if (!created.ok) return { ok: false, error: created.error };
    const linked = await linkDealContact(deal.id, created.id);
    if (!linked.ok) return linked;
    return { ok: true, done: t.created(p.data.name) };
  }

  if (contact.email?.toLowerCase() === email.toLowerCase())
    return { ok: true, done: t.done(contact.name) };
  const supabase = await createClient();
  const { data: row } = await supabase
    .from("network_contacts")
    .select("private_owner_person_id")
    .eq("id", contact.id)
    .maybeSingle();
  if (row?.private_owner_person_id) {
    // A private contact's other coordinates are kept as they are.
    const details = (await privateDetailsOf(supabase, [contact.id])).get(
      contact.id,
    );
    const { error } = await supabase.rpc("set_private_contact_details", {
      p_contact_id: contact.id,
      p_email: email,
      p_phone: details?.phone ?? "",
      p_city: details?.city ?? "",
      p_notes: details?.notes ?? "",
    });
    if (error) {
      console.error("keepMemoRecipient private:", error.message);
      return { ok: false, error: t.failed };
    }
  } else {
    const { data, error } = await supabase
      .from("network_contacts")
      .update({ email })
      .eq("id", contact.id)
      .select("id")
      .maybeSingle();
    if (error || !data) {
      if (error) console.error("keepMemoRecipient:", error.message);
      return { ok: false, error: t.failed };
    }
  }
  revalidatePath(routes.deal(deal.id));
  revalidatePath(routes.networkContact(contact.id));
  return { ok: true, done: t.done(contact.name) };
}
