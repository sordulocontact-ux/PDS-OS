import "server-only";

import type { MoveError, MoveResult } from "@/lib/calendar/move";
import { rescheduleCall } from "@/lib/calls/reschedule-actions";
import { callEndOf } from "@/lib/calls/format";
import { createClient } from "@/lib/supabase/server";
import { parisInstant, parisPlace } from "@/lib/utils/calendar-period";

/**
 * A call dragged to another day of the Calendrier's month (or among the
 * dates without an hour): it keeps its hour and its length. `minute`: a new
 * start, when the move changes it. The move itself is `rescheduleCall`'s (the
 * database decides who may; its Google event follows), not a second way.
 */
export async function moveCallToDay(
  callId: string,
  day: string,
  minute: number | null,
): Promise<MoveResult> {
  const supabase = await createClient();
  const { data: call, error } = await supabase
    .from("calls")
    .select("occurred_at, ends_at, duration_minutes")
    .eq("id", callId)
    .maybeSingle();
  if (error) {
    console.error("moveCallToDay:", error.message);
    return { ok: false, error: "failed" };
  }
  if (!call) return { ok: false, error: "not_found" };
  const start = new Date(call.occurred_at);
  const length =
    new Date(
      callEndOf({
        occurredAt: call.occurred_at,
        endsAt: call.ends_at,
        durationMinutes: call.duration_minutes,
      }),
    ).getTime() - start.getTime();
  const next = parisInstant(day, minute ?? parisPlace(start).minute);
  const result = await rescheduleCall(
    callId,
    next.toISOString(),
    new Date(next.getTime() + length).toISOString(),
  );
  if (result.ok) return { ok: true, googleFailed: result.googleFailed };
  const code: MoveError =
    result.error === "not_found"
      ? "not_found"
      : result.error === "forbidden" || result.error === "unauthorized"
        ? "forbidden"
        : result.error === "date_invalid" ||
            result.error === "end_before_start" ||
            result.error === "slot_too_long"
          ? "invalid"
          : "failed";
  return { ok: false, error: code };
}
