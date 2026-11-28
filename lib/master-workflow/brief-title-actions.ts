"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import {
  BRIEF_DIRECTION_FIELDS,
  type BriefDirectionField,
} from "@/lib/master-workflow/brief-types";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

const t = masterBrief;

const input = z.object({
  projectId: z.uuid(),
  masterId: z.uuid(),
  field: z.enum(BRIEF_DIRECTION_FIELDS),
  value: z.string().trim().max(2000),
});

const COLUMN: Record<BriefDirectionField, string> = {
  direction: "direction",
  references: "references_text",
  constraints: "constraints_text",
};

/**
 * One field of a title's own artistic direction, changed in the title's
 * side sheet of a collective's Brief (PDS MIC 3, 04): it changes this title
 * only; emptied, the title follows the Brief's again. The others of the
 * title are sent back as they are (set_master_brief_title writes the three,
 * the owner only, and deletes an exception left empty).
 */
export async function saveBriefTitleFact(
  projectId: string,
  masterId: string,
  field: BriefDirectionField,
  value: string,
): Promise<WriteResult> {
  const parsed = input.safeParse({ projectId, masterId, field, value });
  await requireApproved();
  if (!parsed.success) return { ok: false, error: t.errors.tooLong };
  const p = parsed.data;
  const supabase = await createClient();
  const { data: row, error: readError } = await supabase
    .from("master_brief_titles")
    .select("direction, references_text, constraints_text")
    .eq("project_id", p.projectId)
    .eq("master_id", p.masterId)
    .maybeSingle();
  if (readError) {
    console.error("saveBriefTitleFact read:", readError.message);
    return { ok: false, error: t.errors.failed };
  }
  const current: Record<string, string | null> = {
    direction: row?.direction ?? null,
    references_text: row?.references_text ?? null,
    constraints_text: row?.constraints_text ?? null,
    [COLUMN[p.field]]: p.value || null,
  };
  // An empty text is no exception (the function trims and forgets it).
  const { error } = await supabase.rpc("set_master_brief_title", {
    p_project_id: p.projectId,
    p_master_id: p.masterId,
    p_direction: current.direction ?? "",
    p_references: current.references_text ?? "",
    p_constraints: current.constraints_text ?? "",
  });
  if (error) {
    console.error("saveBriefTitleFact:", error.code, error.message);
    return {
      ok: false,
      error: error.code === "42501" ? t.errors.forbidden : t.errors.failed,
    };
  }
  revalidatePath(routes.projectMaster(p.projectId), "layout");
  return { ok: true };
}
