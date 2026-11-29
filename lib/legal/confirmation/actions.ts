"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { catalogIdSchema } from "@/lib/catalog/schemas";
import { legal } from "@/lib/i18n/fr/legal";
import { auth } from "@/lib/i18n/fr/auth";
import { AGREEMENT_NATURES } from "@/lib/legal/agreement-nature";
import { isToDecide } from "@/lib/legal/contracts/decision-view";
import { loadAgreements } from "@/lib/legal/contracts/queries";
import {
  SACEM_DECLARATIONS,
  SACEM_HANDLERS,
  SACEM_STATES,
} from "@/lib/legal/sacem-titles";
import { ruleNatureOf } from "@/lib/legal/title-synthesis";
import { legalOutcome } from "@/lib/legal/outcome";
import { getProject } from "@/lib/projects/queries";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { auth, legal };

export type RulesResult =
  { ok: true; applied: number } | { ok: false; error: string };

const rulesSchema = z.object({
  projectId: catalogIdSchema,
  sacemManagedOutside: z.boolean().nullable(),
  artistNature: z.enum(AGREEMENT_NATURES).nullable(),
  beatmakerNature: z.enum(AGREEMENT_NATURES).nullable(),
});

async function projectFor(projectId: string) {
  const access = await requireApproved();
  if (!can(access, "manage_legal")) return null;
  const project = await getProject(projectId);
  return project ? { access, project } : null;
}

/**
 * « Règles du projet », said once (PDS MIC 3, 04): SACEM handled outside PDS
 * or not, the nature of agreement by default for a guest artist and for a
 * beatmaker. Saving applies a default to each person of its kind nobody
 * decided for yet (decide_legal_agreement, one person at a time, as
 * « Contrats des intervenants » does); a decision already taken is never
 * changed: it stays the title's exception.
 */
export async function saveProjectRules(
  input: z.input<typeof rulesSchema>,
): Promise<RulesResult> {
  const t = fr.legal.rules;
  const parsed = rulesSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: t.failed };
  const loaded = await projectFor(parsed.data.projectId);
  if (!loaded) return { ok: false, error: fr.auth.errors.forbidden };
  const { project, access } = loaded;
  const rules = {
    sacemManagedOutside: parsed.data.sacemManagedOutside,
    artistNature: parsed.data.artistNature,
    beatmakerNature: parsed.data.beatmakerNature,
  };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_legal_project_rules", {
    p_project_id: project.id,
    p_sacem_managed_outside: rules.sacemManagedOutside,
    p_artist_nature: rules.artistNature,
    p_beatmaker_nature: rules.beatmakerNature,
  });
  if (error) {
    console.error("saveProjectRules:", error.message);
    return {
      ok: false,
      error: error.code === "42501" ? fr.auth.errors.forbidden : t.failed,
    };
  }

  // Each person nobody decided for, of a kind the rules give a default to.
  const { rows } = await loadAgreements(project, access);
  let applied = 0;
  for (const row of rows) {
    if (row.decision.kind !== "undecided" || !isToDecide(row)) continue;
    const nature = ruleNatureOf(rules, row);
    if (!nature) continue;
    const { error: decideError } = await supabase.rpc(
      "decide_legal_agreement",
      {
        p_project_id: project.id,
        p_person_key: row.key,
        p_contact_id: row.contactId,
        p_roles: row.formRoles,
        p_decision: "agreement",
        p_nature: nature,
        p_reason: null,
        p_template_id: null,
        p_fee_cents: null,
      },
    );
    if (decideError)
      console.error("saveProjectRules apply:", decideError.message);
    else applied += 1;
  }
  revalidatePath(routes.projectLegal(project.id), "layout");
  revalidatePath(routes.projectWork(project.id));
  return { ok: true, applied };
}

const sacemSchema = z.object({
  projectId: catalogIdSchema,
  masterId: catalogIdSchema,
  // null: back to the project's rule.
  declaration: z.enum(SACEM_DECLARATIONS).nullable(),
  handledBy: z.enum(SACEM_HANDLERS).nullable(),
  state: z.enum(SACEM_STATES).nullable(),
  thirdParty: z.string().trim().max(200).nullable(),
});

export type SacemResult = { ok: true } | { ok: false; error: string };

/** A title's SACEM, as an exception to the project's rule (or back to it):
 * only this title changes (set_legal_sacem_title). */
export async function saveTitleSacem(
  input: z.input<typeof sacemSchema>,
): Promise<SacemResult> {
  const t = fr.legal.titles.sacemForm;
  const parsed = sacemSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: t.failed };
  const loaded = await projectFor(parsed.data.projectId);
  if (!loaded) return { ok: false, error: fr.auth.errors.forbidden };
  const d = parsed.data;
  if (!loaded.project.masters.some((m) => m.id === d.masterId))
    return { ok: false, error: fr.auth.errors.forbidden };
  const yes = d.declaration === "yes";
  if (yes && (!d.handledBy || !d.state)) return { ok: false, error: t.failed };

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_legal_sacem_title", {
    p_project_id: loaded.project.id,
    p_master_id: d.masterId,
    p_declaration: d.declaration,
    p_handled_by: yes ? d.handledBy : null,
    p_state: yes ? d.state : null,
    p_third_party:
      yes && d.handledBy === "third_party" ? d.thirdParty || null : null,
  });
  if (error) {
    console.error("saveTitleSacem:", error.message);
    return {
      ok: false,
      error: error.code === "42501" ? fr.auth.errors.forbidden : t.failed,
    };
  }
  revalidatePath(routes.projectLegal(loaded.project.id), "layout");
  revalidatePath(routes.projectWork(loaded.project.id));
  return { ok: true };
}

const thirdPartyDoneSchema = z.object({
  projectId: catalogIdSchema,
  masterId: catalogIdSchema,
  thirdParty: z.string().trim().max(200).nullable(),
});

/** « Marquer comme déclarée »: the third party who declares a title said it
 * is done (audit du 29/11/2026: the step waited for « un tiers » with no
 * way to end it). The title's own SACEM (set_legal_sacem_title) becomes
 * « Oui · un tiers · déjà effectuée », its third party kept; the plan's
 * follow-up then reads done (legal_follow_sacem_items). */
export async function markThirdPartySacemDone(
  input: z.input<typeof thirdPartyDoneSchema>,
): Promise<WriteResult> {
  const t = fr.legal.titles.sacemForm;
  const parsed = thirdPartyDoneSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: t.failed };
  const loaded = await projectFor(parsed.data.projectId);
  if (!loaded) return { ok: false, error: fr.auth.errors.forbidden };
  const d = parsed.data;
  if (!loaded.project.masters.some((m) => m.id === d.masterId))
    return { ok: false, error: fr.auth.errors.forbidden };
  return legalOutcome(loaded.project.id, t.thirdPartyDone, async () => {
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_legal_sacem_title", {
      p_project_id: loaded.project.id,
      p_master_id: d.masterId,
      p_declaration: "yes",
      p_handled_by: "third_party",
      p_state: "done",
      p_third_party: d.thirdParty || null,
    });
    if (error) {
      console.error("markThirdPartySacemDone:", error.message);
      return {
        ok: false,
        error: error.code === "42501" ? fr.auth.errors.forbidden : t.failed,
      };
    }
    revalidatePath(routes.projectLegal(loaded.project.id), "layout");
    revalidatePath(routes.projectWork(loaded.project.id));
    return { ok: true };
  });
}
