"use server";

import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { loadMemoCircuit } from "@/lib/deals/memo-circuit-queries";
import { recipientsOf, sendMemoMail } from "@/lib/deals/memo-mail-out";
import { runMemoGesture, uuid } from "@/lib/deals/memo-run";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { deals } from "@/lib/i18n/fr/deals";
import { schedulePendingPushes } from "@/lib/notifications/push";
import { createClient } from "@/lib/supabase/server";
import { formatDay } from "@/lib/utils/day";
import type { WriteResult } from "@/lib/utils/write-result";

// After the memo written by PDS left (20261202150101): « Relancer » in the
// mail's thread, and the counterpart's answer, noted by a person — by hand
// (« Noter sa réponse », « Ce n'est pas ça ») or confirming what PO read in
// her mail (« Confirmer : … », source `mail`). The answer moves the deal:
// confirmed → the contract; a change asked → back to the negotiation.

const t = dealMemos.circuit;
const invalid = { ok: false, error: deals.errors.invalid } as const;

async function told(result: WriteResult): Promise<WriteResult> {
  if (result.ok) await schedulePendingPushes();
  return result;
}

/** « Relancer »: a short mail in the thread of the memo sent, from po@ in
 * the reader's name, then counted on the memo (the database checks it
 * still waits and who may). */
export async function remindDealMemo(
  dealId: string,
  memoId: string,
): Promise<WriteResult> {
  const access = await requireApproved();
  if (!uuid.safeParse(dealId).success || !uuid.safeParse(memoId).success)
    return invalid;
  const circuit = await loadMemoCircuit(dealId);
  if (!circuit.canSend) return { ok: false, error: deals.errors.forbidden };
  if (circuit.memo?.id !== memoId || !circuit.memo.sent)
    return { ok: false, error: dealMemos.errors.memo_not_waiting };
  const supabase = await createClient();
  const { data: memo } = await supabase
    .from("deal_memos")
    .select(
      "sent_message_id, sent_subject, sent_recipients, sent_on, recipient_name",
    )
    .eq("id", memoId)
    .maybeSingle();
  const recipients = recipientsOf(memo?.sent_recipients);
  if (!memo?.sent_message_id || !recipients)
    return { ok: false, error: dealMemos.errors.memo_not_mailed };
  const sent = await sendMemoMail({
    dealId,
    to: recipients.to,
    cc: recipients.cc,
    subject: t.remind.subject(memo.sent_subject ?? dealMemos.section),
    text: t.remind.message(memo.sent_on ? formatDay(memo.sent_on) : ""),
    sender: {
      name:
        [access.firstName, access.lastName].filter(Boolean).join(" ") ||
        (access.email ?? "PDS"),
      email: access.email,
    },
    thread: memo.sent_message_id,
  });
  if (!sent.ok)
    return {
      ok: false,
      error:
        sent.reason === "disabled" ? dealMemos.send.disabled : t.remind.failed,
    };
  const who = memo.recipient_name ?? recipients.to[0] ?? "";
  return runMemoGesture(dealId, "remindDealMemo", t.remind.done(who), (s) =>
    s.rpc("remind_deal_memo", { p_memo_id: memoId }),
  );
}

const replyInput = z
  .object({
    kind: z.enum(["confirmed", "changes_requested"]),
    text: z
      .string()
      .trim()
      .max(2000)
      .nullish()
      .transform((v) => v || null),
    // `mail`: « Confirmer : … » what PO read in her mail.
    source: z.enum(["manual", "mail"]).default("manual"),
  })
  .refine((v) => v.kind === "confirmed" || v.text !== null);

/** « Enregistrer sa réponse » / « Confirmer : … »: the counterpart confirms
 * the accord (→ Contractualisation) or asks for a change, her words required
 * (→ Négociation, the next version of the memo). */
export async function noteDealMemoReply(
  dealId: string,
  memoId: string,
  input: z.input<typeof replyInput>,
): Promise<WriteResult> {
  if (!uuid.safeParse(memoId).success) return invalid;
  const p = replyInput.safeParse(input);
  if (!p.success)
    return {
      ok: false,
      error: input.kind
        ? dealMemos.errors.reason_required
        : t.reply.kindRequired,
    };
  const done =
    p.data.source === "mail"
      ? p.data.kind === "confirmed"
        ? t.reply.confirmedDone
        : t.reply.done
      : t.reply.done;
  return told(
    await runMemoGesture(dealId, "noteDealMemoReply", done, (s) =>
      s.rpc("record_deal_memo_reply", {
        p_memo_id: memoId,
        p_kind: p.data.kind,
        p_text: p.data.text ?? undefined,
        p_source: p.data.source,
      }),
    ),
  );
}
