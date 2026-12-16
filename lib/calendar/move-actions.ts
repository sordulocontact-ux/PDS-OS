"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { getAccess } from "@/lib/auth/dal";
import { MOVABLE_KINDS } from "@/lib/calendar/items";
import type { MoveResult } from "@/lib/calendar/move";
import { moveCallToDay } from "@/lib/calls/move-to-day";
import { todayInParis } from "@/lib/insights/dates";
import { moveSession } from "@/lib/sessions/move";
import { moveTask } from "@/lib/work/move-task";

const moveInput = z.object({
  kind: z.enum(MOVABLE_KINDS),
  id: z.uuid(),
  day: z.iso.date(),
  // The minute of the day it now starts at, when the move changes it (the
  // week's hours); null keeps its own hour.
  minute: z.number().int().min(0).max(1439).nullable(),
});

/**
 * A date dragged to another day (or hour) in the Calendrier. Only a call, a
 * studio session or a task tied to no workflow: nothing else is accepted
 * here, whatever the request says. Each kind keeps its own rules and its own
 * write (a call: `rescheduleCall`, its Google event with it; a session:
 * manage_sessions; a task: its assignee), every one under the user's session
 * (RLS). Never to a day before today.
 */
export async function moveCalendarItem(
  input: z.input<typeof moveInput>,
): Promise<MoveResult> {
  const access = await getAccess();
  if (access.state !== "approved") return { ok: false, error: "forbidden" };
  const parsed = moveInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid_input" };
  const { kind, id, day, minute } = parsed.data;
  if (day < todayInParis()) return { ok: false, error: "past" };

  const result =
    kind === "call"
      ? await moveCallToDay(id, day, minute)
      : kind === "session"
        ? await moveSession(id, day, minute)
        : await moveTask(access, id, day);
  if (result.ok) refresh();
  return result;
}
