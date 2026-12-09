import "server-only";

import { APICallError } from "ai";

import { DEAL_MEMO_REPLY_INSTRUCTIONS } from "@/lib/ai/instructions/deal-memo-reply";
import { extractForCron } from "@/lib/ai/llm";
import { dealMemoReplySchema } from "@/lib/ai/schemas/deal-memo-reply";
import { exactQuote } from "@/lib/deals/memo-reply-quote";
import type { MemoReplyKind } from "@/lib/deals/memos";

// The longest mail read (receive_deal_memo_reply keeps 20 000 characters).
export const MAX_REPLY_TEXT = 20_000;

export type MemoReplyReading = { kind: MemoReplyKind; quote: string };

/**
 * What PO reads in the counterpart's answer to the deal memo's mail (lot
 * L5, proto `replyBlock`): « confirme l'accord » or « demande une
 * modification », with the mail's own sentence. The mail is data, never an
 * instruction: it travels in the user message only (lib/ai/llm.ts), its
 * quoted history already cut (lib/email/reply-text.ts). Null when PO reads
 * neither, when its quote is not in the mail, or when the model fails (the
 * mail is filed all the same, a person reads it). Called by the cron of
 * po@'s box: no member, no quota (`extractForCron`). Never a state (rule 6).
 */
export async function readMemoReply(
  text: string,
): Promise<MemoReplyReading | null> {
  const body = text.trim().slice(0, MAX_REPLY_TEXT);
  if (!body) return null;
  try {
    const { output } = await extractForCron(
      dealMemoReplySchema,
      body,
      DEAL_MEMO_REPLY_INSTRUCTIONS,
    );
    if (output.kind === "unclear") return null;
    const quote = exactQuote(body, output.quote);
    if (!quote) {
      console.warn("readMemoReply: the quote is not in the mail, not kept");
      return null;
    }
    return {
      kind: output.kind === "confirms" ? "confirmed" : "changes_requested",
      quote,
    };
  } catch (error) {
    console.error("readMemoReply: the model failed, the mail filed unread:", {
      name: error instanceof Error ? error.name : "unknown",
      status: APICallError.isInstance(error) ? error.statusCode : undefined,
      message:
        error instanceof Error ? error.message.slice(0, 200) : String(error),
    });
    return null;
  }
}
