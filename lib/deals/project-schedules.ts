import "server-only";

import type { DealNegotiator } from "@/lib/deals/types";
import {
  dealScheduleOf,
  type DealSchedule,
} from "@/lib/projects/deal-schedule";
import { personName } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";

// What the PDS MIC's screens read with the user's session (20261204100101):
// the deadlines of the projects of a deals' list, one grouped read; the
// members a participation may be transmitted to.

/** The schedule of each project of the list that has a shoot, by project
 * id: read even by whoever sees a deal of the project without seeing the
 * project (the business manager, read_deal_project_schedules). */
export async function loadDealProjectSchedules(
  projectIds: readonly (string | null)[],
): Promise<Map<string, DealSchedule>> {
  const ids = [...new Set(projectIds.filter((id): id is string => !!id))];
  const out = new Map<string, DealSchedule>();
  if (ids.length === 0) return out;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("read_deal_project_schedules", {
    p_project_ids: ids,
  });
  if (error) console.error("loadDealProjectSchedules:", error.message);
  for (const row of data ?? []) {
    const schedule = dealScheduleOf({
      shootOn: row.shoot_on,
      dealsOffset: row.deals_due_offset_days,
      contractsOffset: row.contracts_due_offset_days,
    });
    if (schedule) out.set(row.project_id, schedule);
  }
  return out;
}

/** The members a participation may be transmitted to (active, holding
 * « negotiate »: list_deal_negotiators), for the project's owner and the
 * direction; empty for anyone else. */
export async function loadDealNegotiators(): Promise<DealNegotiator[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_deal_negotiators");
  if (error) console.error("loadDealNegotiators:", error.message);
  return (data ?? []).map((n) => ({
    id: n.person_id,
    name: personName(n.first_name, n.last_name),
    role: n.role,
  }));
}
