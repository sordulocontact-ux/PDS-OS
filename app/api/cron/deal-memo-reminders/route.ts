import { cronJson as json, isCronAuthorized } from "@/lib/cron/auth";
import { recipientsOf, sendMemoMail } from "@/lib/deals/memo-mail-out";
import { emailEnabled } from "@/lib/email/send";
import { getServerEnv } from "@/lib/env";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDay } from "@/lib/utils/day";

/**
 * The daily reminders of the deal memos sent by e-mail (Vercel cron at 9 h
 * UTC, 10 h in Paris in winter, see vercel.json; 20261202150101): « Chaque
 * jour à 10 h », a short mail in the memo's thread, while the counterpart
 * has not answered and the deal is still in its validated accord, once a
 * day, 7 at most — the 7th tells the sender (the database writes the
 * notification). Not triggered by a user: the service role, cron only.
 */

export const maxDuration = 120;
export const dynamic = "force-dynamic";

const t = dealMemos.circuit.remind;

export async function GET(request: Request) {
  let env;
  try {
    env = getServerEnv();
  } catch {
    return json({ error: "misconfigured" }, 503);
  }
  if (!env.CRON_SECRET || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return json({ error: "misconfigured" }, 503);
  }
  if (
    !isCronAuthorized(request.headers.get("authorization"), env.CRON_SECRET)
  ) {
    return json({ error: "unauthorized" }, 401);
  }
  // Without po@'s SMTP nothing leaves: no reminder is counted.
  if (!emailEnabled()) return json({ due: 0, sent: 0, disabled: true });

  const supabase = createAdminClient();
  if (!supabase) return json({ error: "misconfigured" }, 503);

  const { data: due, error } = await supabase.rpc("due_deal_memo_reminders");
  if (error) {
    console.error("cron deal-memo-reminders:", error.code, error.message);
    return json({ error: "query_failed" }, 500);
  }
  const summary = { due: due.length, sent: 0, failed: 0 };
  for (const memo of due) {
    const recipients = recipientsOf(memo.recipients);
    if (!recipients || !memo.message_id) {
      summary.failed += 1;
      continue;
    }
    const sent = await sendMemoMail({
      dealId: memo.deal_id,
      to: recipients.to,
      cc: recipients.cc,
      subject: t.subject(memo.subject ?? dealMemos.section),
      text: t.message(formatDay(memo.sent_on)),
      sender: { name: memo.sender_name || "PDS", email: memo.sender_email },
      thread: memo.message_id,
    });
    if (!sent.ok) {
      summary.failed += 1;
      continue;
    }
    const counted = await supabase.rpc("record_deal_memo_auto_reminder", {
      p_memo_id: memo.memo_id,
    });
    if (counted.error)
      console.error("cron deal-memo-reminders count:", counted.error.message);
    summary.sent += 1;
  }
  return json(summary);
}
