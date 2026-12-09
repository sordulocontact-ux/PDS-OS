import "server-only";

import type { MemoState } from "@/lib/deals/memo-step";
import { createClient } from "@/lib/supabase/server";

// The memo's circuit of each deal, read with the user's session
// (20261202150101): who sends the memo, what the reader may do on it, and
// the state of the latest memo — what memoStep() needs, for a list of deals
// (« À traiter ») as for one deal's page.

export type MemoCircuit = {
  // Who sends the validated memo: its negotiator, else the owner of the
  // deal's project (20261204100101; the direction may always).
  sender: { id: string; name: string } | null;
  // The reader may send it (« Envoyer », « Je l'ai envoyé autrement »,
  // « Relancer »), note the counterpart's answer.
  canSend: boolean;
  canNoteReply: boolean;
  // The negotiator's address, in copy of the mail.
  negotiatorEmail: string | null;
  // The latest memo, null when none was made yet.
  memo:
    | (MemoState & { id: string; number: number; recipientName: string | null })
    | null;
};

const NONE: MemoCircuit = {
  sender: null,
  canSend: false,
  canNoteReply: false,
  negotiatorEmail: null,
  memo: null,
};

/** By deal id; a deal the reader does not read is left out. */
export async function loadMemoCircuits(
  dealIds: string[],
): Promise<Map<string, MemoCircuit>> {
  const out = new Map<string, MemoCircuit>();
  const ids = [...new Set(dealIds)];
  if (ids.length === 0) return out;
  const supabase = await createClient();
  const [circuits, memos] = await Promise.all([
    supabase.rpc("read_deal_memo_circuits", { p_deal_ids: ids }),
    supabase
      .from("deal_memos")
      .select(
        "id, deal_id, number, source, status, submitted_at, changes_at, reopened_at, sent_at, reply_kind, recipient_name",
      )
      .in("deal_id", ids)
      .order("number", { ascending: false }),
  ]);
  if (circuits.error)
    console.error("read_deal_memo_circuits:", circuits.error.message);
  if (memos.error) console.error("loadMemoCircuits:", memos.error.message);

  const latest = new Map<string, NonNullable<typeof memos.data>[number]>();
  for (const m of memos.data ?? [])
    if (!latest.has(m.deal_id)) latest.set(m.deal_id, m);
  const waiting = [...latest.values()]
    .filter((m) => m.source === "pds" && m.sent_at && !m.reply_kind)
    .map((m) => m.id);
  const { data: mails, error } = waiting.length
    ? await supabase
        .from("deal_memo_reply_mails")
        .select("memo_id")
        .in("memo_id", waiting)
    : { data: [], error: null };
  if (error) console.error("loadMemoCircuits mails:", error.message);
  const answered = new Set((mails ?? []).map((r) => r.memo_id));

  for (const c of circuits.data ?? []) {
    const m = latest.get(c.deal_id);
    out.set(c.deal_id, {
      ...NONE,
      sender:
        c.sender_person_id && c.sender_name
          ? { id: c.sender_person_id, name: c.sender_name }
          : null,
      canSend: c.can_send,
      canNoteReply: c.can_note_reply,
      negotiatorEmail: c.negotiator_email,
      memo: m
        ? {
            id: m.id,
            number: m.number,
            recipientName: m.recipient_name,
            source:
              m.source === "email"
                ? "email"
                : m.source === "upload"
                  ? "upload"
                  : "pds",
            status: m.status === "validated" ? "validated" : "draft",
            submitted: m.submitted_at !== null,
            changesAsked: m.changes_at !== null,
            reopened: m.reopened_at !== null,
            sent: m.sent_at !== null,
            replyKind:
              m.reply_kind === "confirmed" ||
              m.reply_kind === "changes_requested"
                ? m.reply_kind
                : null,
            mailReceived: answered.has(m.id),
          }
        : null,
    });
  }
  return out;
}

/** One deal's circuit (its page). */
export async function loadMemoCircuit(dealId: string): Promise<MemoCircuit> {
  return (await loadMemoCircuits([dealId])).get(dealId) ?? NONE;
}
