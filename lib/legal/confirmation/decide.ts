import "server-only";

import type { SlotChoice } from "@/lib/legal/confirmation/sons";
import type { createClient } from "@/lib/supabase/server";

/** One person's decision (decide_legal_agreement, with the viewer's
 * rights). */
export function decideAgreement(
  supabase: Awaited<ReturnType<typeof createClient>>,
  projectId: string,
  d: {
    key: string;
    contactId: string | null;
    roles: string[];
    decision: SlotChoice;
    template: string | null;
  },
) {
  return supabase.rpc("decide_legal_agreement", {
    p_project_id: projectId,
    p_person_key: d.key,
    p_contact_id: d.contactId as string,
    p_roles: d.roles,
    p_decision: d.decision.decision,
    p_nature: (d.decision.decision === "agreement"
      ? d.decision.nature
      : null) as string,
    p_reason: (d.decision.decision === "not_needed"
      ? d.decision.reason.trim()
      : null) as string,
    p_template_id: d.template as string,
    p_fee_cents: null as unknown as number,
  });
}
