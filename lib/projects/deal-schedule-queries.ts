import "server-only";

import {
  CONTRACTS_DUE_OFFSET_DAYS,
  DEALS_DUE_OFFSET_DAYS,
  dealScheduleOf,
  type DealSchedule,
} from "@/lib/projects/deal-schedule";
import { createClient } from "@/lib/supabase/server";

// A project's shoot and deadlines (PDS MIC, 20261204100101), for its page:
// what is stored, the dates computed by code, and whether the reader may
// change them (can_set_project_deal_schedule; the database decides again).

export type ProjectDealScheduleView = {
  shootOn: string | null;
  // The offsets stored (null: the default) and the defaults, for the form.
  dealsOffset: number | null;
  contractsOffset: number | null;
  defaults: { deals: number; contracts: number };
  // The dates computed from the shoot; null without one.
  schedule: DealSchedule | null;
  canEdit: boolean;
};

/** Null when the reader does not see the project. */
export async function loadProjectDealSchedule(
  projectId: string,
): Promise<ProjectDealScheduleView | null> {
  const supabase = await createClient();
  const [project, edit] = await Promise.all([
    supabase
      .from("projects")
      .select("shoot_on, deals_due_offset_days, contracts_due_offset_days")
      .eq("id", projectId)
      .maybeSingle(),
    supabase.rpc("can_set_project_deal_schedule", { p_project_id: projectId }),
  ]);
  if (project.error)
    console.error("loadProjectDealSchedule:", project.error.message);
  if (edit.error)
    console.error("can_set_project_deal_schedule:", edit.error.message);
  const row = project.data;
  if (!row) return null;
  return {
    shootOn: row.shoot_on,
    dealsOffset: row.deals_due_offset_days,
    contractsOffset: row.contracts_due_offset_days,
    defaults: {
      deals: DEALS_DUE_OFFSET_DAYS,
      contracts: CONTRACTS_DUE_OFFSET_DAYS,
    },
    schedule: dealScheduleOf({
      shootOn: row.shoot_on,
      dealsOffset: row.deals_due_offset_days,
      contractsOffset: row.contracts_due_offset_days,
    }),
    canEdit: edit.data === true,
  };
}
