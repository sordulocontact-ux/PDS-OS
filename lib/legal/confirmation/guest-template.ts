import "server-only";

import { listValidatedTemplates } from "@/lib/legal/contracts/templates";
import { trackedCache } from "@/lib/projects/live-deps";
import { createClient } from "@/lib/supabase/server";

// The participation's template of a collective (Sacha, 03/12/2026): the
// rule « Invité en featuring → Participation » of the Confirmation carries a
// template of the library, chosen once by the direction
// (set_legal_guest_template). Read with the viewer's session (RLS:
// manage_legal).

export type RuleTemplate = { id: string; name: string; version: number };

/** The template the direction chose for the guests, if any. */
export const readGuestTemplate = trackedCache(
  async (projectId: string): Promise<RuleTemplate | null> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("legal_project_rules")
      .select(
        "template:contract_templates!legal_project_rules_guest_template_same_org(id, name, version)",
      )
      .eq("project_id", projectId)
      .maybeSingle();
    if (error) console.error("readGuestTemplate:", error.message);
    return data?.template ?? null;
  },
);

/** The library's validated templates a guest's participation may use (a
 * performer's). */
export async function guestTemplateOptions(): Promise<
  Array<{ id: string; label: string }>
> {
  return (await listValidatedTemplates())
    .filter((t) => t.roles.includes("performer"))
    .map((t) => ({ id: t.id, label: `${t.name} · v${t.version}` }));
}
