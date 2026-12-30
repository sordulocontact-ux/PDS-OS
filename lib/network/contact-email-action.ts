"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { privateDetailsOf } from "@/lib/network/private-details";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// The one address missing on a contact's card, added from the page that
// needs it: with the user's session (RLS), never over an address already
// there, a private contact's only by whoever reads its coordinates.

const schema = z.object({
  projectId: z.uuid(),
  contactId: z.uuid(),
  email: z
    .string()
    .trim()
    .max(320)
    .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/),
});

export async function addContactEmail(
  input: z.input<typeof schema>,
): Promise<WriteResult> {
  const t = legalSplits.fix.errors;
  const access = await requireApproved();
  if (!can(access, "manage_network")) return { ok: false, error: t.forbidden };
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: t.email };
  const { projectId, contactId, email } = parsed.data;

  const supabase = await createClient();
  const { data: contact } = await supabase
    .from("network_contacts")
    .select("id, email, private_owner_person_id, archived_at")
    .eq("id", contactId)
    .maybeSingle();
  if (!contact || contact.archived_at) return { ok: false, error: t.notFound };

  if (contact.private_owner_person_id) {
    const { data: canRead } = await supabase.rpc("can_read_contact_details", {
      p_contact_id: contact.id,
    });
    if (canRead !== true) return { ok: false, error: t.private };
    const kept = (await privateDetailsOf(supabase, [contact.id])).get(
      contact.id,
    );
    if (kept?.email?.trim()) return { ok: false, error: t.already };
    const { error } = await supabase.rpc("set_private_contact_details", {
      p_contact_id: contact.id,
      p_email: email,
      p_phone: kept?.phone ?? null,
      p_city: kept?.city ?? null,
      p_notes: kept?.notes ?? null,
    });
    if (error) {
      if (error.code === "42501") return { ok: false, error: t.private };
      console.error("addContactEmail private:", error.message);
      return { ok: false, error: t.failed };
    }
  } else {
    if (contact.email?.trim()) return { ok: false, error: t.already };
    const update = supabase
      .from("network_contacts")
      .update({ email })
      .eq("id", contact.id);
    // Still empty when written: an address added meanwhile stays.
    const { data, error } = await (
      contact.email === null
        ? update.is("email", null)
        : update.eq("email", contact.email)
    )
      .select("id")
      .maybeSingle();
    if (error || !data) {
      if (error) console.error("addContactEmail:", error.message);
      return { ok: false, error: t.failed };
    }
  }
  revalidatePath(routes.projectLegal(projectId), "layout");
  revalidatePath(routes.network);
  revalidatePath(routes.networkContact(contact.id));
  return { ok: true };
}
