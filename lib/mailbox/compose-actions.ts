"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { envelopeInput } from "@/lib/email/envelope";
import { mailboxCompose } from "@/lib/i18n/fr/mailbox-compose";
import { memberSenderOf, sendAsMember } from "@/lib/mailbox/send-as-member";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

const t = mailboxCompose;

const input = z.object({
  envelope: envelopeInput,
  subject: z.string().trim().min(1).max(500),
  message: z.string().trim().min(1).max(20000),
  replyToId: z.uuid().optional(),
});
export type SendMailboxMailInput = z.input<typeof input>;

/**
 * « Écrire un mail » and « Répondre » on the page « Mails »: sent from PO's
 * address in the member's name and recorded at once in « Envoyés »
 * (lib/mailbox/send-as-member.ts).
 */
export async function sendMailboxMail(
  raw: SendMailboxMailInput,
): Promise<WriteResult> {
  const p = input.safeParse(raw);
  if (!p.success) return { ok: false, error: t.errors.invalid };
  const sender = memberSenderOf(await requireApproved());
  if (!sender) return { ok: false, error: t.errors.invalid };
  const supabase = await createClient();

  let inReplyTo: string | undefined;
  let references: string[] = [];
  if (p.data.replyToId) {
    // Read under the session: only a message the member may see.
    const { data: origin } = await supabase
      .from("mailbox_messages")
      .select("message_id, thread_ids")
      .eq("id", p.data.replyToId)
      .maybeSingle();
    if (!origin) return { ok: false, error: t.errors.notFound };
    inReplyTo = origin.message_id;
    references = [...new Set([...origin.thread_ids, origin.message_id])];
  }

  const [first, ...alsoTo] = p.data.envelope.to;
  const sent = await sendAsMember(
    supabase,
    sender,
    {
      to: [first, ...alsoTo],
      cc: p.data.envelope.cc,
      bcc: p.data.envelope.bcc,
      subject: p.data.subject,
      message: p.data.message,
      inReplyTo,
      references,
    },
    "sendMailboxMail",
  );
  if (!sent.ok)
    return {
      ok: false,
      error: sent.reason === "disabled" ? t.errors.disabled : t.errors.failed,
    };

  revalidatePath(routes.mailbox);
  return { ok: true, done: t.done };
}
