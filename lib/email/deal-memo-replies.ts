import "server-only";

import { readMemoReply, MAX_REPLY_TEXT } from "@/lib/deals/memo-reply-read";
import { dealOfAddress } from "@/lib/email/deal-memo-address";
import {
  memoReplyRoute,
  type ReplyRoute,
  type SentMemo,
} from "@/lib/email/deal-memo-reply-route";
import type { Inbox, InboxEnvelope } from "@/lib/email/inbox";
import { messageIdKey } from "@/lib/email/thread";
import type { createAdminClient } from "@/lib/supabase/admin";

type Admin = NonNullable<ReturnType<typeof createAdminClient>>;

// The answers PO reads in one run (the cron has 60 s): the others are read
// at the next run, 10 minutes later (not filed, so not known yet).
const MAX_READS = 5;

export type MemoReplies = {
  /** Whether the mail answers a memo sent (lib/email/deal-memo-reply-route.ts). */
  route: (e: InboxEnvelope) => ReplyRoute | null;
  /** Files the answer in its deal with what PO reads in it; true when filed. */
  file: (inbox: Inbox, e: InboxEnvelope, memo: SentMemo) => Promise<boolean>;
};

/**
 * The counterpart's answers to the deal memos PDS sent (lot L5), read by
 * the cron of po@'s box (service role, no user triggers it): the memos
 * sent of the open deals, who answers them, the team's addresses, the
 * answers already filed (PO never reads one twice). `dealContacts`: the
 * known addresses of each deal's contacts (lib/email/deal-memo-senders.ts).
 */
export async function loadMemoReplies(
  supabase: Admin,
  dealIds: string[],
  dealContacts: Map<string, string[]>,
  messageIds: string[],
): Promise<MemoReplies | null> {
  const [memos, team, filed] = await Promise.all([
    sentMemos(supabase, dealIds, dealContacts),
    teamAddresses(supabase),
    filedReplyIds(supabase, messageIds),
  ]);
  if (!memos || !team) return null;
  let reads = 0;
  return {
    route: (e) =>
      memos.length === 0
        ? null
        : memoReplyRoute(e, memos, { dealOfAddress, team }),
    file: async (inbox, e, memo) => {
      if (filed.has(e.messageId) || reads >= MAX_READS) return false;
      reads += 1;
      const message = await inbox.read(e.uid);
      if (!message) return false;
      // Their words, the quoted history cut (lib/email/reply-text.ts):
      // PO reads, and the database keeps, the same text.
      const text = message.text.slice(0, MAX_REPLY_TEXT);
      const reading = await readMemoReply(text);
      const { data, error } = await supabase.rpc("receive_deal_memo_reply", {
        p_deal_id: memo.dealId,
        p_message_id: e.messageId,
        p_from: e.from ?? "",
        p_received_at: (e.date ?? new Date()).toISOString(),
        p_text: text,
        p_read_kind: reading?.kind,
        p_read_quote: reading?.quote,
      });
      if (error) console.error("fileMemoReply:", error.code, error.message);
      if (error || !data) return false;
      filed.add(e.messageId);
      return true;
    },
  };
}

async function sentMemos(
  supabase: Admin,
  dealIds: string[],
  dealContacts: Map<string, string[]>,
): Promise<SentMemo[] | null> {
  if (dealIds.length === 0) return [];
  const [memos, deals] = await Promise.all([
    supabase
      .from("deal_memos")
      .select(
        "id, deal_id, number, source, sent_at, reply_at, sent_message_id, sent_recipients",
      )
      .in("deal_id", dealIds),
    supabase
      .from("deals")
      .select("id, stage, agreement_status")
      .in("id", dealIds),
  ]);
  if (memos.error || deals.error) {
    console.error(
      "loadMemoReplies memos:",
      (memos.error ?? deals.error)?.message,
    );
    return null;
  }
  const latest = new Map<string, number>();
  for (const m of memos.data)
    latest.set(m.deal_id, Math.max(latest.get(m.deal_id) ?? 0, m.number));
  const accord = new Set(
    deals.data
      .filter(
        (d) => d.stage === "agreement" && d.agreement_status === "validated",
      )
      .map((d) => d.id),
  );
  return memos.data
    .filter((m) => m.source === "pds" && m.sent_at !== null)
    .map((m) => ({
      memoId: m.id,
      dealId: m.deal_id,
      messageKey: messageIdKey(m.sent_message_id),
      waiting:
        m.reply_at === null &&
        latest.get(m.deal_id) === m.number &&
        accord.has(m.deal_id),
      repliers: [
        ...new Set([
          ...sentTo(m.sent_recipients),
          ...(dealContacts.get(m.deal_id) ?? []),
        ]),
      ],
    }));
}

/** The addresses a memo's mail went to (`sent_recipients.to`). */
function sentTo(value: unknown): string[] {
  if (!value || typeof value !== "object") return [];
  const to = (value as Record<string, unknown>).to;
  return Array.isArray(to)
    ? to
        .filter((a): a is string => typeof a === "string")
        .map((a) => a.trim().toLowerCase())
        .filter(Boolean)
    : [];
}

/** The members' addresses (in PDS OS, and their work address): a member
 * answering in the thread is never the counterpart. */
async function teamAddresses(supabase: Admin): Promise<Set<string> | null> {
  const { data, error } = await supabase
    .from("memberships")
    .select("person_id, google_work_email")
    .eq("status", "approved");
  if (error) {
    console.error("loadMemoReplies team:", error.message);
    return null;
  }
  const personIds = [...new Set(data.map((m) => m.person_id))];
  const { data: people, error: peopleError } = personIds.length
    ? await supabase.from("people").select("email").in("id", personIds)
    : { data: [] as Array<{ email: string | null }>, error: null };
  if (peopleError) {
    console.error("loadMemoReplies team:", peopleError.message);
    return null;
  }
  return new Set(
    [...data.map((m) => m.google_work_email), ...people.map((p) => p.email)]
      .map((a) => a?.trim().toLowerCase())
      .filter((a): a is string => Boolean(a)),
  );
}

/** The Message-IDs already filed as answers (asked in small batches). */
async function filedReplyIds(
  supabase: Admin,
  ids: string[],
): Promise<Set<string>> {
  const known = new Set<string>();
  for (let i = 0; i < ids.length; i += 40) {
    const { data } = await supabase
      .from("deal_memo_reply_mails")
      .select("message_id")
      .in("message_id", ids.slice(i, i + 40));
    for (const row of data ?? []) known.add(row.message_id);
  }
  return known;
}
