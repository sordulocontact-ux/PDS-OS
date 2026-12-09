"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { dealFailure } from "@/lib/deals/errors";
import { dealName } from "@/lib/deals/names";
import {
  OBJECTIVE_RESULT_AT,
  type ObjectivePayload,
} from "@/lib/deals/objective";
import { loadDealObjectives } from "@/lib/deals/objective-queries";
import { loadDeal } from "@/lib/deals/queries";
import type { Deal } from "@/lib/deals/types";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";
import { deals } from "@/lib/i18n/fr/deals";
import { schedulePendingPushes } from "@/lib/notifications/push";
import { createClient } from "@/lib/supabase/server";
import type { ResultNext, WriteResult } from "@/lib/utils/write-result";

// The negotiation objective's gestures (20261201130101): one SQL function
// each, with the user's session; the database decides who may and checks
// the ranges again. After each, the result says who acts next (VISION-UX
// rule 7), shown where the gesture was made (OBJECTIVE_RESULT_AT).

const t = dealObjective;
const uuid = z.uuid();
const invalid = { ok: false, error: deals.errors.invalid } as const;

const share = z.number().int().min(0).max(1_000_000);
const payloadSchema = z.object({
  pds_min: share,
  pds_max: share,
  parties: z
    .array(z.object({ contact_id: z.uuid(), min: share, max: share }))
    .max(10),
  advance_max_cents: z.number().int().min(1).max(100_000_000_000).nullable(),
  credits: z.string().max(500),
  why: z.string().max(2000),
});

function failure(where: string, error: { code?: string; message?: string }) {
  return t.refusals[error.message ?? ""] ?? dealFailure(where, error);
}

async function after(dealId: string) {
  revalidatePath(routes.deal(dealId));
  revalidatePath(routes.deals);
  await schedulePendingPushes();
}

const line = (deal: Deal, who: string, todo: string): ResultNext => ({
  who,
  viewer: false,
  viaLink: false,
  todo,
  step: dealName(deal),
});

/** Once validated: the negotiator calls the call (PDS MIC, 20261204100101:
 * no longer the project's owner) then negotiates; without one, the
 * direction (who validates) plans it. */
function nextOfValidated(deal: Deal, me: string | null): ResultNext[] {
  const todo = deal.stage === "to_contact" ? t.next.planCall : t.next.negotiate;
  if (deal.assignee && deal.assignee.id !== me)
    return [line(deal, deal.assignee.name, todo)];
  if (!deal.assignee && deal.stage === "to_contact")
    return [{ ...line(deal, "", t.next.planCall), viewer: true }];
  return [];
}

/** « Envoyer l'objectif à la direction », or « Valider l'objectif » when
 * the direction writes it (validated at once). */
export async function submitDealObjective(
  dealId: string,
  payload: ObjectivePayload,
): Promise<WriteResult> {
  const access = await requireApproved();
  const p = payloadSchema.safeParse(payload);
  if (!uuid.safeParse(dealId).success || !p.success) return invalid;
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_deal_objective", {
    p_deal_id: dealId,
    p_objective: p.data,
  });
  if (error) return { ok: false, error: failure("submitDealObjective", error) };
  await after(dealId);
  const deal = await loadDeal(access, dealId);
  const director = can(access, "validate");
  if (!deal)
    return { ok: true, done: director ? t.done.validated : t.done.sent };
  return director
    ? {
        ok: true,
        done: t.done.validated,
        next: nextOfValidated(deal, access.personId),
        at: OBJECTIVE_RESULT_AT,
      }
    : {
        ok: true,
        done: t.done.sent,
        next: [line(deal, t.next.direction, t.next.validate)],
        at: OBJECTIVE_RESULT_AT,
      };
}

/** « Valider l'objectif » / « Demander une modification » (the direction),
 * the latest version still to validate; a modification needs its reason. */
export async function decideDealObjective(
  dealId: string,
  approve: boolean,
  reason = "",
): Promise<WriteResult> {
  const access = await requireApproved();
  if (!uuid.safeParse(dealId).success) return invalid;
  const text = reason.trim();
  if (!approve && (!text || text.length > 2000))
    return { ok: false, error: deals.errors.reasonRequired };
  const supabase = await createClient();
  const { error } = await supabase.rpc("decide_deal_objective", {
    p_deal_id: dealId,
    p_approve: approve,
    p_reason: approve ? undefined : text,
  });
  if (error) return { ok: false, error: failure("decideDealObjective", error) };
  await after(dealId);
  const [deal, versions] = await Promise.all([
    loadDeal(access, dealId),
    loadDealObjectives(dealId),
  ]);
  const writer = versions[0]?.writtenBy ?? null;
  const done = approve ? t.done.validated : t.done.changes;
  if (!deal) return { ok: true, done };
  return {
    ok: true,
    done,
    next: approve
      ? nextOfValidated(deal, access.personId)
      : writer
        ? [line(deal, writer.name, t.next.fix)]
        : [],
    at: OBJECTIVE_RESULT_AT,
  };
}
