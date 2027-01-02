import "server-only";

import { requireApproved } from "@/lib/auth/dal";
import { addLegalPlanItems } from "@/lib/legal/plan/actions";
import { getProject } from "@/lib/projects/queries";
import { createClient } from "@/lib/supabase/server";

/** A title just credited: its split and SACEM join the launched plan of each
 * project holding it that the viewer owns, without a further gesture
 * (addLegalPlanItems checks the right and does nothing before the launch). */
export async function addPlanItemsForTitle(masterId: string) {
  const access = await requireApproved();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("project_masters")
    .select("project_id")
    .eq("master_id", masterId);
  if (error) console.error("addPlanItemsForTitle:", error.message);
  for (const { project_id } of data ?? []) {
    const project = await getProject(project_id);
    if (project?.ownerPersonId !== access.personId) continue;
    const result = await addLegalPlanItems(project_id, masterId);
    if (!result.ok) console.error("addPlanItemsForTitle:", result.error);
  }
}
