import { cronJson as json, isCronAuthorized } from "@/lib/cron/auth";
import { recipientsOf, sendMemoMail } from "@/lib/deals/memo-mail-out";
import { emailEnabled } from "@/lib/email/send";
import { getServerEnv } from "@/lib/env";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { sendFicheReminders } from "@/lib/legal/forms/auto-remind";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDay } from "@/lib/utils/day";

/**
 * The reminders of the deal memos sent by e-mail (Vercel cron every hour,
 * vercel.json; 20261202150101, rhythms 20261217180101): a short mail in the
 * memo's thread, while the counterpart has not answered and the deal is
 * still in its validated accord, at the memo's rhythm — every 5 hours from
 * 9 h to 19 h in Paris, or every 1, 2, 3 or 7 days from 10 h — 7 at most,
 * the 7th telling the sender (the database writes the notification). The
 * database says what is due; the hour of the day is checked here. Not
 * triggered by a user: the service role, cron only.
 *
 * The same run sends the one e-mail of a fiche de renseignements received
 * incomplete the day before (lib/legal/forms/auto-remind.ts), from 10 h.
 */

export const maxDuration = 120;
export const dynamic = "force-dynamic";

const t = dealMemos.circuit.remind;

/** The hour in Paris, 0 to 23. */
function parisHour(): number {
  return Number(
    new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Europe/Paris",
      hour: "numeric",
      hourCycle: "h23",
    }).format(new Date()),
  );
}

/** A reminder leaves in office hours: every 5 hours from 9 h to 19 h, the
 * day rhythms from 10 h (« Chaque jour à 10 h »). */
const inHours = (everyHours: number, hour: number) =>
  everyHours < 24 ? hour >= 9 && hour <= 19 : hour >= 10;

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

  const hour = parisHour();
  const fiches =
    hour >= 10 && hour <= 19 ? await sendFicheReminders(supabase) : 0;

  const { data: due, error } = await supabase.rpc("due_deal_memo_reminders");
  if (error) {
    console.error("cron deal-memo-reminders:", error.code, error.message);
    return json({ error: "query_failed" }, 500);
  }
  const now = due.filter((memo) => inHours(memo.every_hours, hour));
  const summary = { due: now.length, sent: 0, failed: 0, fiches };
  for (const memo of now) {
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
