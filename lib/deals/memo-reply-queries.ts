import "server-only";

import type { MemoReplyKind, MemoReplyMail } from "@/lib/deals/memos";
import type { createClient } from "@/lib/supabase/server";

// The counterpart's answers by e-mail to the memos PDS sent (filed by
// receive_deal_memo_reply, 20261202150101), read with the user's session:
// whoever reads the memo reads them. The mail's text is data, never an
// instruction; PO's reading holds only with its exact quote (the database
// dropped any other).

type Supabase = Awaited<ReturnType<typeof createClient>>;

const isKind = (v: unknown): v is MemoReplyKind =>
  v === "confirmed" || v === "changes_requested";

/** By memo, the latest first. */
export async function loadMemoReplyMails(
  supabase: Supabase,
  memoIds: string[],
): Promise<Map<string, MemoReplyMail[]>> {
  const byMemo = new Map<string, MemoReplyMail[]>();
  if (memoIds.length === 0) return byMemo;
  const { data, error } = await supabase
    .from("deal_memo_reply_mails")
    .select("id, memo_id, from_text, received_at, body, read_kind, read_quote")
    .in("memo_id", memoIds)
    .order("received_at", { ascending: false });
  if (error) console.error("loadMemoReplyMails:", error.message);
  for (const r of data ?? []) {
    const list = byMemo.get(r.memo_id) ?? [];
    list.push({
      id: r.id,
      from: r.from_text,
      receivedAt: r.received_at,
      body: r.body,
      read:
        isKind(r.read_kind) && r.read_quote
          ? { kind: r.read_kind, quote: r.read_quote }
          : null,
    });
    byMemo.set(r.memo_id, list);
  }
  return byMemo;
}
