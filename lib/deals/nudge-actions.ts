"use server";

import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { dealFailure } from "@/lib/deals/errors";
import { deals } from "@/lib/i18n/fr/deals";
import { schedulePendingPushes } from "@/lib/notifications/push";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// « Relancer <négociateur> » from a late row of a collective's titles (Ibé
// 02/12/2026: « Alizée peut suivre et relancer même depuis l'application »):
// nudge_deal_negotiator decides who may (the project's owner, the
// direction), refuses a deal concluded, stopped or without negotiator, and
// a second nudge within 24 hours; the negotiator gets « deal_nudged ».

const t = deals.nudge;

const input = z.object({ dealId: z.uuid(), negotiator: z.string().max(200) });

export async function nudgeDealNegotiator(
  dealId: string,
  negotiator: string,
): Promise<WriteResult> {
  await requireApproved();
  const p = input.safeParse({ dealId, negotiator });
  if (!p.success) return { ok: false, error: deals.errors.invalid };
  const supabase = await createClient();
  const { error } = await supabase.rpc("nudge_deal_negotiator", {
    p_deal_id: p.data.dealId,
  });
  if (error) {
    const message = error.message ?? "";
    if (message === "nudge_too_soon") return { ok: false, error: t.tooSoon };
    if (message === "deal_closed") return { ok: false, error: t.concluded };
    if (message === "negotiator_required")
      return { ok: false, error: t.noNegotiator };
    return { ok: false, error: dealFailure("nudgeDealNegotiator", error) };
  }
  await schedulePendingPushes();
  return { ok: true, done: t.done(p.data.negotiator) };
}
