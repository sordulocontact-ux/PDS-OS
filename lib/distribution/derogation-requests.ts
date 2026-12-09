import "server-only";

import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { createClient } from "@/lib/supabase/server";

const t = distributionJourney.derogation.request;

/**
 * After a derogation is granted: the requests of the Dossier still open
 * are lifted, with what solved them. Best effort: the derogation stands
 * even if a request stays (its owner lifts it by hand).
 */
export async function liftDerogationRequests(
  projectId: string,
  releaseId: string | null,
): Promise<void> {
  const supabase = await createClient();
  let query = supabase
    .from("step_blockers")
    .select("id")
    .eq("project_id", projectId)
    .eq("module", "distribution")
    .eq("step_key", "dossier")
    .eq("next_action", t.nextAction)
    .is("lifted_at", null);
  query = releaseId
    ? query.eq("subject_id", releaseId)
    : query.is("subject_id", null);
  const { data, error } = await query;
  if (error) return console.error("liftDerogationRequests:", error.message);
  for (const row of data ?? []) {
    const { error: lift } = await supabase.rpc("lift_step_blocker", {
      p_blocker_id: row.id,
      p_note: t.lifted,
    });
    if (lift) console.error("liftDerogationRequests:", lift.message);
  }
}
