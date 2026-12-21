"use server";

import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { loadMemoCircuit } from "@/lib/deals/memo-circuit-queries";
import { loadMemoMailDraft } from "@/lib/deals/memo-mail-draft";
import { sendMemoMail } from "@/lib/deals/memo-mail-out";
import { memoAttachments } from "@/lib/deals/memo-mail-send";
import { memoReplyTo } from "@/lib/deals/memo-mail-queries";
import {
  memoAddress,
  memoRecipientName,
} from "@/lib/deals/memo-mail-recipient";
import { loadDealMemos } from "@/lib/deals/memo-queries";
import { runMemoGesture, uuid } from "@/lib/deals/memo-run";
import { MEMO_OTHER_CHANNELS } from "@/lib/deals/memos";
import { loadDeal } from "@/lib/deals/queries";
import { envelopeProof } from "@/lib/email/envelope";
import {
  DEFAULT_REMINDER_RHYTHM,
  isReminderRhythm,
} from "@/lib/deals/memo-reminders";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { deals } from "@/lib/i18n/fr/deals";
import { schedulePendingPushes } from "@/lib/notifications/push";
import type { WriteResult } from "@/lib/utils/write-result";

// The memo written by PDS (proto docs/protos/deals-parcours.html v5,
// 20261202150101): sent to the direction, then to the counterpart by its
// sender — by e-mail from po@ or « Je l'ai envoyé autrement ». Each gesture
// is one SQL function with the user's session; the database decides who may.
// The direction's « Valider » / « Demander des modifications » stay in
// memo-actions.ts / memo-mail-actions.ts; the answer and the reminder are in
// memo-reply-actions.ts.

const t = dealMemos.circuit;

/** After a gesture that notifies. */
async function told(result: WriteResult): Promise<WriteResult> {
  if (result.ok) await schedulePendingPushes();
  return result;
}

/** « Envoyer le deal memo à la direction » (the negotiator; the direction:
 * validated at once). */
export async function sendMemoToDirection(
  dealId: string,
): Promise<WriteResult> {
  const access = await requireApproved();
  const done = can(access, "validate") ? t.validatedDirect : t.toDirectionDone;
  return told(
    await runMemoGesture(dealId, "sendMemoToDirection", done, (s) =>
      s.rpc("send_deal_memo_to_direction", { p_deal_id: dealId }),
    ),
  );
}

/** « ⋯ › Modifier » (Sacha 02/12/2026), even once validated: whoever writes
 * the deal reopens its latest memo written by PDS — back to the
 * negotiation, the reminders stopped, its next version sent to the
 * direction as n° + 1 (reopen_deal_memo, 20261202170101). Nobody is told. */
export async function reopenDealMemo(
  dealId: string,
  memoId: string,
): Promise<WriteResult> {
  if (!uuid.safeParse(memoId).success)
    return { ok: false, error: deals.errors.invalid };
  return runMemoGesture(dealId, "reopenDealMemo", t.menu.edited, (s) =>
    s.rpc("reopen_deal_memo", { p_memo_id: memoId }),
  );
}

// The refusal in French (the errors' table is a record).
const fail = (error: string | undefined) =>
  ({ error: error ?? deals.errors.invalid }) as const;

/** The deal, its latest memo (the one to send) and its circuit, read with
 * the user's session; an error in French when the memo cannot leave. */
async function sendable(dealId: string, memoId: string) {
  const access = await requireApproved();
  if (!uuid.safeParse(dealId).success || !uuid.safeParse(memoId).success)
    return fail(deals.errors.invalid);
  const deal = await loadDeal(access, dealId).catch(() => null);
  if (!deal) return fail(dealMemos.errors.memo_not_found);
  const [memos, circuit] = await Promise.all([
    loadDealMemos(deal.id, deal.kind),
    loadMemoCircuit(deal.id),
  ]);
  const memo = memos[0];
  if (!memo || memo.id !== memoId) return fail(dealMemos.errors.memo_not_found);
  if (memo.status !== "validated")
    return fail(dealMemos.errors.memo_not_validated);
  if (memo.sent) return fail(dealMemos.errors.memo_sent);
  // A memo received may also be sent back by whoever writes the deal.
  if (!circuit.canSend && !(memo.source !== "pds" && deal.canWrite))
    return fail(deals.errors.forbidden);
  if (
    memo.source === "pds" &&
    !(deal.stage === "agreement" && deal.agreementStatus === "validated")
  )
    return fail(dealMemos.errors.memo_not_sendable);
  return { access, deal, memo, circuit } as const;
}

const mailInput = z.object({
  // « À », written or kept by the sender (Sacha 02/12/2026): one address.
  to: memoAddress,
  subject: z.string().trim().min(1).max(300),
  message: z.string().trim().min(1).max(4000),
  // « Relance »: its rhythm in hours, null for none (every day at 10 h by
  // default on the page).
  reminderEvery: z.number().int().refine(isReminderRhythm).nullable(),
});

/**
 * « Envoyer »: the validated memo leaves from po@ in the sender's name —
 * « À » the address written (pre-filled with the deal's contact, Sacha
 * 02/12/2026), « Cc » its negotiator (read again here, never from the
 * browser), its PDF joined, the subject and message as written — then the
 * sending is kept with its Message-ID (the reminders' thread) and whom it
 * went to. Who may send stays the database's (lock_deal_memo_for 'send').
 * A memo written by PDS then waits for the counterpart's answer.
 */
export async function mailDealMemo(
  dealId: string,
  memoId: string,
  input: z.input<typeof mailInput>,
): Promise<WriteResult> {
  const p = mailInput.safeParse(input);
  if (!p.success)
    return {
      ok: false,
      error: memoAddress.safeParse(input.to).success
        ? dealMemos.send.invalid
        : t.mail.toInvalid,
    };
  const ready = await sendable(dealId, memoId);
  if ("error" in ready) return { ok: false, error: ready.error };
  const { access, deal, memo, circuit } = ready;
  const draft = await loadMemoMailDraft(deal, memo, circuit);
  const attachments = await memoAttachments(memo, deal);
  if (!attachments) return { ok: false, error: dealMemos.send.noAttachment };
  const to = [p.data.to];
  const cc = draft.cc ? [draft.cc.email] : [];
  const sent = await sendMemoMail({
    dealId: deal.id,
    to,
    cc,
    subject: p.data.subject,
    text: p.data.message,
    sender: {
      name:
        [access.firstName, access.lastName].filter(Boolean).join(" ") ||
        (access.email ?? "PDS"),
      email: access.email,
    },
    attachments,
  });
  if (!sent.ok)
    return {
      ok: false,
      error:
        sent.reason === "disabled"
          ? dealMemos.send.disabled
          : dealMemos.send.failed,
    };
  const result = await runMemoGesture(
    deal.id,
    "mailDealMemo",
    t.mail.done,
    (s) =>
      s.rpc("record_deal_memo_mailed", {
        p_memo_id: memo.id,
        p_sent_to: envelopeProof({ to, cc, bcc: [] }),
        p_recipient_name: memoRecipientName(draft, p.data.to),
        p_message_id: sent.messageId,
        p_subject: p.data.subject,
        p_recipients: { to, cc },
        p_reminders: memo.source === "pds" && p.data.reminderEvery !== null,
        p_reminder_every_hours: p.data.reminderEvery ?? DEFAULT_REMINDER_RHYTHM,
      }),
  );
  // Left, but not kept: said, never hidden.
  if (!result.ok) console.error("mailDealMemo: sent, not recorded");
  return told(result);
}

const otherInput = z.object({
  channel: z.enum(MEMO_OTHER_CHANNELS),
  sentOn: z.iso.date(),
});

/** « Je l'ai envoyé autrement »: WhatsApp, their e-mail or in person, and
 * the day. Nothing is validated by it: the answer is awaited. */
export async function sendDealMemoOtherwise(
  dealId: string,
  memoId: string,
  input: z.input<typeof otherInput>,
): Promise<WriteResult> {
  const p = otherInput.safeParse(input);
  if (!p.success)
    return {
      ok: false,
      error: input.channel ? t.other.dayRequired : t.other.channelRequired,
    };
  const ready = await sendable(dealId, memoId);
  if ("error" in ready) return { ok: false, error: ready.error };
  const { deal, memo } = ready;
  // Her answer is signed with the contact's name (the Réseau's).
  const to = await memoReplyTo(null, {
    id: deal.id,
    counterpartId: deal.counterpartId,
    artistId: deal.artistId,
  });
  return told(
    await runMemoGesture(deal.id, "sendDealMemoOtherwise", t.other.done, (s) =>
      s.rpc("record_deal_memo_sent_otherwise", {
        p_memo_id: memo.id,
        p_channel: p.data.channel,
        p_sent_on: p.data.sentOn,
        p_recipient_name: to?.source === "network" ? to.name : undefined,
      }),
    ),
  );
}
