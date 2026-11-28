import "server-only";

import { isAgreementNature } from "@/lib/legal/agreement-nature";
import type { InventoryRows } from "@/lib/legal/inventory-rows";
import {
  NO_RULES,
  isSacemDeclaration,
  isSacemHandler,
  isSacemState,
  titleSacem,
  type ProjectRules,
  type SacemException,
  type TitleSacem,
} from "@/lib/legal/sacem-titles";
import { trackedCache } from "@/lib/projects/live-deps";
import { createClient } from "@/lib/supabase/server";

// The project's legal rules and its titles' SACEM exceptions
// (20261128190301), read with the viewer's session (RLS: manage_legal on a
// project seen). Read once per request.

export const loadProjectRules = trackedCache(
  async (projectId: string): Promise<ProjectRules> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("legal_project_rules")
      .select("sacem_managed_outside, artist_nature, beatmaker_nature")
      .eq("project_id", projectId)
      .maybeSingle();
    if (error) console.error("loadProjectRules:", error.message);
    if (!data) return NO_RULES;
    return {
      sacemManagedOutside: data.sacem_managed_outside,
      artistNature: isAgreementNature(data.artist_nature)
        ? data.artist_nature
        : null,
      beatmakerNature: isAgreementNature(data.beatmaker_nature)
        ? data.beatmaker_nature
        : null,
    };
  },
);

export const loadSacemExceptions = trackedCache(
  async (projectId: string): Promise<SacemException[]> => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("legal_sacem_titles")
      .select("master_id, declaration, handled_by, third_party, state")
      .eq("project_id", projectId);
    if (error) console.error("loadSacemExceptions:", error.message);
    return (data ?? []).flatMap((row): SacemException[] =>
      isSacemDeclaration(row.declaration)
        ? [
            {
              masterId: row.master_id,
              declaration: row.declaration,
              handledBy: isSacemHandler(row.handled_by) ? row.handled_by : null,
              thirdParty: row.third_party,
              state: isSacemState(row.state) ? row.state : null,
            },
          ]
        : [],
    );
  },
);

/** Each title's SACEM as it applies, by title id (JSON-safe). */
export function sacemByTitle(
  rows: Pick<InventoryRows, "titles" | "filedOf">,
  rules: ProjectRules,
  exceptions: SacemException[],
): Record<string, TitleSacem> {
  return Object.fromEntries(
    rows.titles.map((master) => {
      const filed = rows.filedOf.get(master.id)?.get("sacem") ?? null;
      return [
        master.id,
        titleSacem(
          rules,
          exceptions.find((e) => e.masterId === master.id) ?? null,
          filed
            ? {
                status: filed.status,
                reference: filed.reference,
                proofFileId: filed.proofFileId,
                thirdParty: filed.thirdParty,
              }
            : null,
        ),
      ];
    }),
  );
}

/** The titles' SACEM of a project, for the plan (proposal, « Ajouter au
 * plan », what appeared since the launch). */
export async function loadTitleSacem(
  projectId: string,
  rows: Pick<InventoryRows, "titles" | "filedOf">,
): Promise<Record<string, TitleSacem>> {
  const [rules, exceptions] = await Promise.all([
    loadProjectRules(projectId),
    loadSacemExceptions(projectId),
  ]);
  return sacemByTitle(rows, rules, exceptions);
}
