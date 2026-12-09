"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { callPrep } from "@/lib/i18n/fr/call-prep";
import { cancelMeetEvent } from "@/lib/integrations/google-calendar";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

/**
 * « Annuler l'échange » of any module (Cadrage, Stratégie, Direction
 * créative, Brief du Master, Production, a deal): the exchange planned but
 * not recorded is removed by the database (cancel_planned_exchange: its
 * owner only, nothing recorded, the module back to its start choice), then
 * its Google event is cancelled, and Google tells the guests. Google
 * refusing never brings the call back: it is said.
 */
export async function cancelPlannedExchange(
  callId: string,
  noun: "exchange" | "call",
): Promise<WriteResult> {
  const t = callPrep.planned.cancel;
  if (!z.uuid().safeParse(callId).success)
    return { ok: false, error: t.errors.generic };
  await requireApproved();
  const supabase = await createClient();
  const { data: eventId, error } = await supabase.rpc(
    "cancel_planned_exchange",
    { p_call_id: callId },
  );
  if (error) {
    console.error("[calls] cancel exchange:", error.message);
    return {
      ok: false,
      error: error.message.includes("call_recorded")
        ? t.errors.recorded
        : error.code === "42501"
          ? t.errors.forbidden
          : t.errors.generic,
    };
  }
  let notice: string | undefined;
  if (eventId) {
    try {
      await cancelMeetEvent(eventId);
    } catch (googleError) {
      console.error("[calls] google cancel failed:", googleError);
      notice = t.googleFailed;
    }
  }
  revalidatePath(routes.app, "layout");
  return { ok: true, done: t.done[noun], notice };
}
