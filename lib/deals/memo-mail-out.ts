import "server-only";

import { dealMemoAddress } from "@/lib/email/deal-memo-address";
import { composeMessageEmail } from "@/lib/email/compose";
import { type EmailAttachment, sendEmail } from "@/lib/email/send";
import { core } from "@/lib/i18n/fr/core";

// The e-mails of the memo written by PDS (20261202150101): the memo to the
// counterpart and its reminders in the same thread. From po@ in the name of
// the member who sends (lib/email/send.ts, the single entry point), replies
// going back to them and to PO's address of the deal, so that the answer
// reaches po@'s box (lot L5). Shared by the gesture (memo-circuit-actions.ts)
// and the cron of the reminders, which has no session: who sends is given.

export type MemoMail = {
  dealId: string;
  to: string[];
  cc: string[];
  subject: string;
  text: string;
  sender: { name: string; email: string | null };
  attachments?: EmailAttachment[];
  // A reminder: the Message-ID of the memo's mail, its thread.
  thread?: string;
};

export type MemoMailOutcome =
  | { ok: true; messageId: string }
  | { ok: false; reason: "disabled" | "failed" };

export async function sendMemoMail(mail: MemoMail): Promise<MemoMailOutcome> {
  const [first, ...alsoTo] = mail.to;
  if (!first) return { ok: false, reason: "failed" };
  const address = dealMemoAddress(mail.dealId);
  const sent = await sendEmail({
    to: { name: first, email: first },
    alsoTo,
    cc: mail.cc,
    subject: mail.subject,
    ...composeMessageEmail({
      text: mail.text,
      signature: core.linkEmail.signature(mail.sender.name),
      sender: mail.sender.name,
      subject: mail.subject,
    }),
    sender: mail.sender,
    replyTo: address ? [address] : undefined,
    attachments: mail.attachments,
    inReplyTo: mail.thread,
    references: mail.thread ? [mail.thread] : undefined,
  });
  return sent.ok
    ? { ok: true, messageId: sent.messageId }
    : { ok: false, reason: sent.reason };
}

/** The addresses kept on the memo for its reminders. */
export type MemoRecipients = { to: string[]; cc: string[] };

export function recipientsOf(value: unknown): MemoRecipients | null {
  if (!value || typeof value !== "object") return null;
  const { to, cc } = value as Record<string, unknown>;
  const list = (v: unknown) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  const out = { to: list(to), cc: list(cc) };
  return out.to.length ? out : null;
}
