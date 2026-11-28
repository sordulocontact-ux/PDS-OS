import "server-only";

import type { BriefDirection } from "@/lib/master-workflow/brief-types";
import { trackedCache } from "@/lib/projects/live-deps";
import { createClient } from "@/lib/supabase/server";

// The artistic direction of a collective's titles that depart from the
// Brief's (master_brief_titles, PDS MIC 3, 04): read by the Brief step, its
// PDF and the package sent to the engineers. A title absent follows the
// Brief entirely; a field null follows the Brief's.

/** Each title's own artistic direction, by master id. */
export const loadBriefTitleDirections = trackedCache(
  async (projectId: string): Promise<Map<string, BriefDirection>> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("master_brief_titles")
      .select("master_id, direction, references_text, constraints_text")
      .eq("project_id", projectId);
    if (error) console.error("loadBriefTitleDirections:", error.message);
    return new Map(
      (data ?? []).map((row) => [
        row.master_id,
        {
          direction: row.direction,
          references: row.references_text,
          constraints: row.constraints_text,
        },
      ]),
    );
  },
);
