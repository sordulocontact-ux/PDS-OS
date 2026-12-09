"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { DEROGATION_SCOPES } from "@/lib/distribution/validation";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { loadDirectionPerson } from "@/lib/master-workflow/journey-context";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

const t = distributionJourney.derogation.request;

const schema = z.object({
  projectId: z.uuid(),
  releaseId: z.uuid().nullable(),
  scopes: z.array(z.enum(DEROGATION_SCOPES)).min(1),
});

/**
 * « Demander une dérogation à Claire Morel » (audit Distribution du
 * 04/12/2026, D-B2: « demandez-la » had no button). The request is a
 * blocker of the Dossier reported to the direction (report_step_blocker,
 * which notifies it and shows « Lever le blocage » to both), its next
 * action the derogation; granting the derogation lifts it
 * (liftDerogationRequests). No new table: the step's blockers already say
 * who unblocks what.
 */
export async function askDistributionDerogation(
  input: z.input<typeof schema>,
): Promise<WriteResult> {
  await requireApproved();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: t.failed };
  const v = parsed.data;
  const direction = await loadDirectionPerson();
  if (!direction) return { ok: false, error: t.noDirection };
  const supabase = await createClient();
  const { error } = await supabase.rpc("report_step_blocker", {
    p_project_id: v.projectId,
    p_module: "distribution",
    p_step_key: "dossier",
    p_subject_id: v.releaseId,
    p_description: t.description(v.scopes.map((s) => t.scopes[s])),
    p_unblocker_person_id: direction.personId,
    p_unblocker_contact_id: null,
    p_unblocker_name: direction.name,
    p_next_action: t.nextAction,
  });
  if (error) {
    console.error("askDistributionDerogation:", error.message);
    return { ok: false, error: t.failed };
  }
  revalidatePath(routes.project(v.projectId), "layout");
  return { ok: true, done: t.done(direction.name) };
}
