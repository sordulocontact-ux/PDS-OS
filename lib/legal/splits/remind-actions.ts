"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { catalogIdSchema } from "@/lib/catalog/schemas";
import { emailContact } from "@/lib/email/contact-email";
import { projectTitleOf } from "@/lib/email/outcome";
import { emailEnabled } from "@/lib/email/send";
import { fr } from "@/lib/i18n/fr";
import { contactEmails } from "@/lib/legal/splits/contact-emails";
import { createClient } from "@/lib/supabase/server";
import { formatInstant } from "@/lib/utils/instant";
import type { WriteResult } from "@/lib/utils/write-result";

// « Relancer » a right holder who has not answered (spec PDS of 15/12/2026,
// § 8: « PO affiche En attente et permet une relance sans modifier la
// répartition »): the same link, e-mailed again (lib/email/send.ts through
// emailContact, as the first sending), never a new version nor a new link.
// Never two reminders to a person within 24 hours: checked here before the
// e-mail, then by remind_split_confirmation (SQL), which logs it in
// legal_split_events once the e-mail left.

const DAY_MS = 24 * 60 * 60 * 1000;

const ids = z.object({
  projectId: catalogIdSchema,
  confirmationId: catalogIdSchema,
});

export async function remindSplitLink(
  projectId: string,
  confirmationId: string,
): Promise<WriteResult> {
  const t = fr.legalSplits.remind;
  const parsed = ids.safeParse({ projectId, confirmationId });
  const access = await requireApproved();
  if (!parsed.success || !can(access, "manage_legal"))
    return { ok: false, error: fr.auth.errors.forbidden };
  const supabase = await createClient();
  const { data: confirmation } = await supabase
    .from("legal_split_confirmations")
    .select("id, entry_id, version_id, status, expires_at")
    .eq("id", parsed.data.confirmationId)
    .maybeSingle();
  if (
    !confirmation ||
    confirmation.status !== "pending" ||
    new Date(confirmation.expires_at).getTime() <= Date.now()
  )
    return { ok: false, error: fr.legalSplits.errors.closed };
  const { data: entry } = await supabase
    .from("legal_split_entries")
    .select("name, contact_id, house")
    .eq("id", confirmation.entry_id)
    .maybeSingle();
  if (!entry || entry.house)
    return { ok: false, error: fr.legalSplits.errors.closed };
  if (!emailEnabled()) return { ok: false, error: t.disabled };
  const emails = await contactEmails(
    supabase,
    entry.contact_id ? [entry.contact_id] : [],
  );
  if (!entry.contact_id || !emails.has(entry.contact_id))
    return { ok: false, error: t.noEmail };

  const { data: last } = await supabase
    .from("legal_split_events")
    .select("created_at")
    .eq("entry_id", confirmation.entry_id)
    .eq("kind", "split.reminded")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const next = last ? new Date(last.created_at).getTime() + DAY_MS : 0;
  if (next > Date.now())
    return {
      ok: false,
      error: t.tooSoon(formatInstant(new Date(next).toISOString())),
    };

  const title =
    (await masterTitleOf(supabase, confirmation.version_id)) ??
    (await projectTitleOf(parsed.data.projectId));
  const sent = await emailContact({
    projectId: parsed.data.projectId,
    contactId: entry.contact_id,
    subject: t.subject(title),
    body: t.body(title),
    open: fr.legalSplits.links.emailed.open,
  });
  if (sent !== "sent")
    return { ok: false, error: sent === "failed" ? t.failed : t.noEmail };

  const { error } = await supabase.rpc("remind_split_confirmation", {
    p_confirmation_id: confirmation.id,
  });
  // The e-mail left: a refusal here (two reminders at once) only skips
  // the trace of the second one.
  if (error) console.error("remindSplitLink:", error.message);
  revalidatePath(routes.projectLegal(parsed.data.projectId), "layout");
  return { ok: true, done: t.done(entry.name) };
}

async function masterTitleOf(
  supabase: Awaited<ReturnType<typeof createClient>>,
  versionId: string,
): Promise<string | null> {
  const { data: version } = await supabase
    .from("legal_split_versions")
    .select("sheet_id")
    .eq("id", versionId)
    .maybeSingle();
  const { data: sheet } = version
    ? await supabase
        .from("legal_split_sheets")
        .select("master_id")
        .eq("id", version.sheet_id)
        .maybeSingle()
    : { data: null };
  const { data: master } = sheet
    ? await supabase
        .from("masters")
        .select("title")
        .eq("id", sheet.master_id)
        .maybeSingle()
    : { data: null };
  return master?.title ?? null;
}
