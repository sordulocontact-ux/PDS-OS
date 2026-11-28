"use server";

import { databaseErrorMessage } from "@/lib/auth/errors";
import {
  catalogOrganization,
  refreshMaster,
} from "@/lib/catalog/master/action-helpers";
import { catalogIdSchema } from "@/lib/catalog/schemas";
import { fr } from "@/lib/i18n/fr";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

/**
 * « Instrumental » of a title (Sacha, 28/11/2026): ticked, the lack of an
 * author is no gap. A column grant on masters, RLS decides (manage_catalog,
 * a live master).
 */
export async function setMasterInstrumental(
  masterId: string,
  instrumental: boolean,
): Promise<WriteResult> {
  const id = catalogIdSchema.safeParse(masterId);
  if (!id.success || !(await catalogOrganization()))
    return { ok: false, error: fr.auth.errors.forbidden };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("masters")
    .update({ instrumental })
    .eq("id", id.data)
    .select("id");
  if (error) {
    console.error("setMasterInstrumental:", error.message);
    return { ok: false, error: databaseErrorMessage(error) };
  }
  // No row: archived meanwhile (RLS), nothing was written.
  if (!data?.length) return { ok: false, error: fr.masterPage.archivedNote };
  refreshMaster(id.data);
  return { ok: true };
}
