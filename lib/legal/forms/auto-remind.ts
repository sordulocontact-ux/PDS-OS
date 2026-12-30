import "server-only";

import { routes } from "@/lib/auth/redirects";
import { composeLinkEmail } from "@/lib/email/compose";
import { siteUrl } from "@/lib/email/link-email";
import { sendEmail } from "@/lib/email/send";
import { core } from "@/lib/i18n/fr/core";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import { unsealLinkToken } from "@/lib/legal/forms/link-seal";
import { missingLabels } from "@/lib/legal/forms/state";
import type { createAdminClient } from "@/lib/supabase/admin";

const t = legalForms.page.autoReminder;

type AdminClient = NonNullable<ReturnType<typeof createAdminClient>>;

/**
 * The one e-mail a fiche received incomplete gets, the next day: what is
 * missing and the person's own link, where they complete it. Cron only (the
 * service role); the database claims each fiche once.
 */
export async function sendFicheReminders(
  supabase: AdminClient,
): Promise<number> {
  const { data, error } = await supabase.rpc("claim_legal_fiche_reminders");
  if (error) {
    console.error("fiche reminders:", error.code, error.message);
    return 0;
  }
  let count = 0;
  for (const fiche of data) {
    const token = unsealLinkToken(fiche.link_sealed);
    if (!token) continue;
    const sender = fiche.owner_name || fiche.organization;
    const subject = t.subject(fiche.project);
    const sent = await sendEmail({
      to: { name: fiche.person_name, email: fiche.email },
      subject,
      ...composeLinkEmail({
        message: t.body(fiche.person_name, missingLabels(fiche.missing)),
        open: t.open,
        url: siteUrl(routes.legalForm(token)),
        validity: null,
        signature: core.linkEmail.signature(sender),
        sender,
        subject,
      }),
      sender: { name: sender, email: fiche.owner_email },
    });
    if (sent.ok) count += 1;
  }
  return count;
}
