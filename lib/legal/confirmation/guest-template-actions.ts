"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { catalogIdSchema } from "@/lib/catalog/schemas";
import { auth } from "@/lib/i18n/fr/auth";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { auth, legalCollective };

/**
 * « Valider le modèle » on the rule « Invité en featuring → Participation »
 * of a collective's Confirmation (Sacha, 03/12/2026): the direction chooses
 * the guests' template once, from the library's validated ones. The rights
 * (validate_contracts) and the template's state are checked by
 * set_legal_guest_template.
 */
export async function chooseGuestTemplate(
  projectId: string,
  templateId: string,
): Promise<WriteResult> {
  const t = fr.legalCollective.confirmation;
  const ids = z
    .object({ projectId: catalogIdSchema, templateId: catalogIdSchema })
    .safeParse({ projectId, templateId });
  if (!ids.success) return { ok: false, error: t.templateMissing };
  const access = await requireApproved();
  if (!can(access, "validate_contracts"))
    return { ok: false, error: fr.auth.errors.forbidden };
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_legal_guest_template", {
    p_project_id: ids.data.projectId,
    p_template_id: ids.data.templateId,
  });
  if (error) {
    console.error("chooseGuestTemplate:", error.message);
    return {
      ok: false,
      error: error.message.includes("forbidden")
        ? fr.auth.errors.forbidden
        : t.templateFailed,
    };
  }
  revalidatePath(routes.projectLegal(ids.data.projectId), "layout");
  return { ok: true };
}
