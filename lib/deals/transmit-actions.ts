"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { dealFailure } from "@/lib/deals/errors";
import { loadDealNegotiators } from "@/lib/deals/project-schedules";
import { deals } from "@/lib/i18n/fr/deals";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import { todayInParis } from "@/lib/insights/dates";
import { schedulePendingPushes } from "@/lib/notifications/push";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// « Transmettre au business manager » (PDS MIC, Ibé 02/12/2026): the
// project's owner hands artists of a collective (participations in play) to
// a negotiator with the date he answers by. transmit_participations decides
// who may and opens or takes each one's deal; one grouped notification.

const t = pdsMic.transmit;

const input = z.object({
  projectId: z.uuid(),
  participationIds: z.array(z.uuid()).max(200),
  assigneeId: z
    .string()
    .optional()
    .nullable()
    .transform((v) => v || null)
    .pipe(z.uuid().nullable()),
  dueOn: z
    .string()
    .optional()
    .nullable()
    .transform((v) => v || null)
    .pipe(z.iso.date().nullable()),
  note: z
    .string()
    .trim()
    .max(2000)
    .optional()
    .nullable()
    .transform((v) => v || null),
});
export type TransmitParticipationsInput = z.input<typeof input>;

export type TransmitParticipationsResult = WriteResult & {
  // The deals transmitted.
  count?: number;
  fieldErrors?: Partial<
    Record<"participationIds" | "assigneeId" | "dueOn", string>
  >;
};

export async function transmitParticipations(
  values: TransmitParticipationsInput,
): Promise<TransmitParticipationsResult> {
  await requireApproved();
  const p = input.safeParse(values);
  if (!p.success) return { ok: false, error: deals.errors.invalid };
  const { projectId, participationIds, assigneeId, dueOn, note } = p.data;
  // Every missing field at once, each with its reason (« Manques à la
  // validation »).
  const fieldErrors: TransmitParticipationsResult["fieldErrors"] = {};
  if (participationIds.length === 0)
    fieldErrors.participationIds = t.errors.participationsRequired;
  if (!assigneeId) fieldErrors.assigneeId = t.errors.negotiatorRequired;
  if (!dueOn) fieldErrors.dueOn = t.errors.dueRequired;
  else if (dueOn < todayInParis()) fieldErrors.dueOn = t.errors.duePast;
  const first = Object.values(fieldErrors)[0];
  if (first || !assigneeId || !dueOn)
    return { ok: false, error: first ?? deals.errors.invalid, fieldErrors };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("transmit_participations", {
    p_project_id: projectId,
    p_participation_ids: participationIds,
    p_assignee: assigneeId,
    p_due_on: dueOn,
    p_note: note ?? undefined,
  });
  if (error)
    return { ok: false, error: dealFailure("transmitParticipations", error) };
  await schedulePendingPushes();
  revalidatePath(routes.project(projectId), "layout");
  revalidatePath(routes.deals);
  revalidatePath(routes.work);
  revalidatePath(routes.app);
  const name =
    (await loadDealNegotiators()).find((n) => n.id === assigneeId)?.name ?? "";
  return { ok: true, count: data, done: t.done(data, name) };
}
