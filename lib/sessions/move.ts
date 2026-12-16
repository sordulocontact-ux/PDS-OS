import "server-only";

import { SESSION_STATUSES, oneOf } from "@/lib/catalog/master/rules";
import type { MoveResult } from "@/lib/calendar/move";
import { timeInParis, todayInParis } from "@/lib/insights/dates";
import { syncSessionCalendar } from "@/lib/sessions/calendar";
import { sessionStateOf, type SessionState } from "@/lib/sessions/state";
import { refreshSessions, sessionsOrganization } from "@/lib/sessions/write";
import { createClient } from "@/lib/supabase/server";
import { clock } from "@/lib/utils/calendar-period";

type Row = {
  status: string;
  session_date: string | null;
  starts_at: string | null;
  ends_at: string | null;
  reported_at: string | null;
};

// "09:30:00" (a time column) → "09:30".
const hm = (value: string | null) => (value ? value.slice(0, 5) : null);
const minutesOf = (value: string) => {
  const [h, m] = value.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

/** The state of a session row, as the Sessions studio computes it. */
export function sessionRowState(
  row: Row,
  now: { today: string; time: string },
): SessionState {
  return sessionStateOf(
    {
      status: oneOf(SESSION_STATUSES, row.status, "done"),
      date: row.session_date,
      startsAt: hm(row.starts_at),
      endsAt: hm(row.ends_at),
      reported: row.reported_at !== null,
    },
    now,
  );
}

/** Only a session not begun can be moved: Prévue (lib/sessions/state.ts). */
export const isSessionMovable = (state: SessionState) => state === "planned";

/**
 * A studio session dragged in the Calendrier: another day, and with `minute`
 * another start (its end follows, the length kept). Same rights as « Modifier »
 * (manage_sessions, and RLS writes again); never once it has begun or has its
 * report, never to a time already gone. The label's Google Agenda follows.
 */
export async function moveSession(
  sessionId: string,
  day: string,
  minute: number | null,
): Promise<MoveResult> {
  if (!(await sessionsOrganization())) return { ok: false, error: "forbidden" };
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("master_sessions")
    .select("status, session_date, starts_at, ends_at, reported_at")
    .eq("id", sessionId)
    .maybeSingle();
  if (error) {
    console.error("moveSession:", error.message);
    return { ok: false, error: "failed" };
  }
  if (!row?.session_date) return { ok: false, error: "not_found" };
  const now = { today: todayInParis(), time: timeInParis() };
  if (!isSessionMovable(sessionRowState(row, now)))
    return { ok: false, error: "closed" };

  let startsAt = hm(row.starts_at);
  let endsAt = hm(row.ends_at);
  // A session without hours has none to move.
  if (minute !== null && startsAt) {
    const shift = minute - minutesOf(startsAt);
    const end = endsAt ? minutesOf(endsAt) + shift : null;
    if (end !== null && (end <= minute || end > 24 * 60 - 1))
      return { ok: false, error: "invalid" };
    startsAt = clock(minute);
    endsAt = end === null ? null : clock(end);
  }
  // Today, but at an hour already gone: it would be over before it starts.
  if (day === now.today && startsAt && startsAt <= now.time)
    return { ok: false, error: "past" };

  const { data: moved, error: writeError } = await supabase
    .from("master_sessions")
    .update({ session_date: day, starts_at: startsAt, ends_at: endsAt })
    .eq("id", sessionId)
    .select("id");
  if (writeError) {
    console.error("moveSession:", writeError.message);
    return { ok: false, error: "failed" };
  }
  if (moved.length === 0) return { ok: false, error: "forbidden" };
  // Told to the label's Google Agenda; Google refusing never undoes it.
  await syncSessionCalendar(sessionId);
  refreshSessions(sessionId);
  return { ok: true, googleFailed: false };
}
