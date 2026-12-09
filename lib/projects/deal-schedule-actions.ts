"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { dealFailure } from "@/lib/deals/errors";
import { deals } from "@/lib/i18n/fr/deals";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import {
  CONTRACTS_DUE_OFFSET_DAYS,
  DEALS_DUE_OFFSET_DAYS,
  offsetOf,
} from "@/lib/projects/deal-schedule";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// The shoot of a project and its deals' deadlines (PDS MIC, 20261204100101):
// the dates chosen become offsets before the shoot (null = the default),
// set_project_deal_schedule decides who may (the project's owner, the
// direction, a creator before the launch) and checks the order again.

const t = pdsMic.schedule;

const day = z
  .string()
  .optional()
  .nullable()
  .transform((v) => v || null)
  .pipe(z.iso.date().nullable());

const input = z.object({
  projectId: z.uuid(),
  shootOn: day,
  // The dates chosen; null keeps the default (S-3, S-1).
  dealsDueOn: day,
  contractsDueOn: day,
});
export type ProjectDealScheduleInput = z.input<typeof input>;

/** Fields in error, by name, for the form (FieldError). */
export type ProjectDealScheduleResult = WriteResult & {
  fieldErrors?: Partial<
    Record<"shootOn" | "dealsDueOn" | "contractsDueOn", string>
  >;
};

/** « Tournage et échéances »: the shoot, then the two deadlines before it,
 * the accords before the contracts. No shoot clears the deadlines. */
export async function setProjectDealSchedule(
  values: ProjectDealScheduleInput,
): Promise<ProjectDealScheduleResult> {
  await requireApproved();
  const p = input.safeParse(values);
  if (!p.success) return { ok: false, error: deals.errors.invalid };
  const { projectId, shootOn, dealsDueOn, contractsDueOn } = p.data;
  if (!shootOn && (dealsDueOn || contractsDueOn))
    return {
      ok: false,
      error: t.errors.shootRequired,
      fieldErrors: { shootOn: t.errors.shootRequired },
    };
  const dealsOffset = shootOn
    ? offsetOf(shootOn, dealsDueOn, DEALS_DUE_OFFSET_DAYS)
    : null;
  const contractsOffset = shootOn
    ? offsetOf(shootOn, contractsDueOn, CONTRACTS_DUE_OFFSET_DAYS)
    : null;
  const accordsDays = dealsOffset ?? DEALS_DUE_OFFSET_DAYS;
  const contractsDays = contractsOffset ?? CONTRACTS_DUE_OFFSET_DAYS;
  // Each deadline before the shoot, the accords before the contracts.
  if (accordsDays > 365 || accordsDays <= contractsDays)
    return {
      ok: false,
      error: t.errors.order,
      fieldErrors: { dealsDueOn: t.errors.order },
    };
  if (contractsDays < 0)
    return {
      ok: false,
      error: t.errors.order,
      fieldErrors: { contractsDueOn: t.errors.order },
    };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_project_deal_schedule", {
    p_project_id: projectId,
    p_shoot_on: shootOn,
    p_deals_due_offset_days: dealsOffset ?? undefined,
    p_contracts_due_offset_days: contractsOffset ?? undefined,
  });
  if (error) {
    if (error.message === "forbidden" || error.code === "42501")
      return { ok: false, error: t.errors.forbidden };
    return { ok: false, error: dealFailure("setProjectDealSchedule", error) };
  }
  revalidatePath(routes.project(projectId), "layout");
  revalidatePath(routes.deals);
  return { ok: true, done: shootOn ? t.done : t.cleared };
}
