import "server-only";

import type { Access } from "@/lib/auth/access";
import { core } from "@/lib/i18n/fr/core";
import { composeMessageEmail } from "@/lib/email/compose";
import { sendEmail } from "@/lib/email/send";
import { getServerEnv } from "@/lib/env";
import type { createClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

const SNIPPET = 280;

/** The member an e-mail is sent for: her name, her address, her rows. */
export type MemberSender = {
  organizationId: string;
  personId: string;
  name: string;
  email: string | null;
};

export function memberSenderOf(access: Access): MemberSender | null {
  if (!access.organizationId || !access.personId) return null;
  return {
    organizationId: access.organizationId,
    personId: access.personId,
    name:
      [access.firstName, access.lastName].filter(Boolean).join(" ") ||
      (access.email ?? "PDS"),
    email: access.email,
  };
}

/** « Sacha Moricet, PDS »: what every e-mail a member sends ends with. */
export const memberSignature = (sender: MemberSender) =>
  core.linkEmail.signature(sender.name);

export type MemberMail = {
  // Lowercase or not: recorded lowercased. One address at least.
  to: [string, ...string[]];
  cc: string[];
  bcc: string[];
  subject: string;
  message: string;
  inReplyTo?: string;
  references: string[];
};

/**
 * An e-mail written by a member (the page « Mails », « Contacter » from a
 * list of the Réseau): sent by `sendEmail` from PO's address in the
 * member's name (replies to the member, then to PO's own address so they
 * come back into the mailbox), signed with her name, then recorded at once
 * in « Envoyés » under the member's session (RLS: theirs only). A failed
 * record is only logged (`where`): the cron copies the e-mail from Gmail's
 * Sent folder by its Message-ID.
 */
export async function sendAsMember(
  supabase: Client,
  sender: MemberSender,
  mail: MemberMail,
  where: string,
): Promise<
  { ok: true; messageId: string } | { ok: false; reason: "disabled" | "failed" }
> {
  const poAddress = getServerEnv().EMAIL_SMTP_USER;
  const [first, ...alsoTo] = mail.to;
  const composed = composeMessageEmail({
    text: mail.message,
    signature: memberSignature(sender),
    sender: sender.name,
    subject: mail.subject,
  });
  const sent = await sendEmail({
    to: { name: first, email: first },
    alsoTo,
    cc: mail.cc,
    bcc: mail.bcc,
    subject: mail.subject,
    ...composed,
    sender: { name: sender.name, email: sender.email },
    replyTo: poAddress ? [poAddress] : undefined,
    inReplyTo: mail.inReplyTo,
    references: mail.references,
  });
  if (!sent.ok) return sent;

  const { error } = await supabase.from("mailbox_messages").insert({
    organization_id: sender.organizationId,
    folder: "sent",
    message_id: sent.messageId,
    person_ids: [sender.personId],
    thread_ids: mail.references,
    from_name: `${sender.name} · PDS`,
    from_address: poAddress ?? null,
    to_addresses: mail.to.map((a) => a.toLowerCase()),
    cc_addresses: mail.cc.map((a) => a.toLowerCase()),
    names: {},
    subject: mail.subject,
    sent_at: new Date().toISOString(),
    snippet: composed.text.replace(/\s+/g, " ").trim().slice(0, SNIPPET),
    body_text: composed.text,
  });
  // Sent, not recorded: the cron copies it from Gmail's Sent folder.
  if (error) console.error(`${where} record:`, error.code);
  return { ok: true, messageId: sent.messageId };
}
