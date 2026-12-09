"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { catalogIdSchema } from "@/lib/catalog/schemas";
import { auth } from "@/lib/i18n/fr/auth";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { AGREEMENT_NATURES } from "@/lib/legal/agreement-nature";
import { isToDecide } from "@/lib/legal/contracts/decision-view";
import { loadAgreements } from "@/lib/legal/contracts/queries";
import { readGuestTemplate } from "@/lib/legal/confirmation/guest-template";
import { decideAgreement as decide } from "@/lib/legal/confirmation/decide";
import type { SlotChoice } from "@/lib/legal/confirmation/sons";
import { slotErrors } from "@/lib/legal/confirmation/sons-slots";
import { loadSonsConfirmation } from "@/lib/legal/confirmation/sons-queries";
import { loadIntake } from "@/lib/legal/intake/queries";
import { isMainArtist, mainArtistOf } from "@/lib/legal/main-artist";
import { launchLegalPlan } from "@/lib/legal/plan/actions";
import { legalPlanRow, legalIntakeRow } from "@/lib/legal/shared-rows";
import {
  legalProjectTitles,
  loadTitleContractNeeds,
  loadTitleContractProposals,
} from "@/lib/legal/title-contracts";
import { ruleNatureOf } from "@/lib/legal/title-synthesis";
import { getProject } from "@/lib/projects/queries";
import { createClient } from "@/lib/supabase/server";
import { normalizeSearch } from "@/lib/utils/search";

const fr = { auth, legalCollective };

const choiceSchema = z.discriminatedUnion("decision", [
  z.object({
    decision: z.literal("agreement"),
    nature: z.enum(AGREEMENT_NATURES),
  }),
  z.object({
    decision: z.literal("not_needed"),
    reason: z.string().trim().max(500),
  }),
]);

const schema = z.object({
  projectId: catalogIdSchema,
  choices: z.record(z.string().min(1).max(200), choiceSchema),
});

export type ConfirmSonsResult =
  { ok: true } | { ok: false; error: string; fields?: Record<string, string> };

/**
 * « Confirmer le dossier » (proto « juridique-par-son », 03/12/2026; Ibé
 * 30/11/2026: the plan generated at the Confirmation; a project of its own
 * too since 04/12/2026): one gesture that, in order, (1) says the
 * project's rules (a guest's participation by default, the SACEM by the
 * publisher when the sons have one), (2) decides every agreement still
 * open (a project of its own's main artist put in the legal file first by
 * prepareSonsDossier, in its own request) — a collective's main artist « pas d'accord,
 * artiste du label », a person the rules settle as they say, the others as
 * chosen in their card —, (3) confirms a collective's sons' contracts as
 * proposed (replacing « Contrats du titre »), (4) confirms the dossier and
 * (5) launches the plan, every démarche kept, the owner answering for it.
 * Each write is the existing SQL function's, with the viewer's rights; a
 * failure midway keeps what is done, and a second click goes on.
 */
export async function confirmSonsDossier(
  input: z.input<typeof schema>,
): Promise<ConfirmSonsResult> {
  const t = fr.legalCollective.confirmation;
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: t.failed };
  const access = await requireApproved();
  if (!can(access, "manage_legal"))
    return { ok: false, error: fr.auth.errors.forbidden };
  const project = await getProject(parsed.data.projectId);
  if (!project) return { ok: false, error: fr.auth.errors.forbidden };
  const projectId = project.id;

  const view = await loadSonsConfirmation(projectId);
  const open = fr.legalCollective.nouns[view.noun].open;
  if (view.open) return { ok: false, error: open };
  if (!view.editable) return { ok: false, error: fr.auth.errors.forbidden };
  const choices = parsed.data.choices as Record<string, SlotChoice | undefined>;
  const fields = slotErrors(view.cards, choices);
  if (Object.keys(fields).length > 0)
    return {
      ok: false,
      error: t.missing(Object.keys(fields).length),
      fields,
    };

  const supabase = await createClient();
  const failed = (scope: string, message: string): ConfirmSonsResult => {
    console.error(`confirmSonsDossier ${scope}:`, message);
    revalidatePath(routes.projectLegal(projectId), "layout");
    return { ok: false, error: t.failed };
  };

  // 1. The project's rules.
  const rules = view.rules;
  {
    const { error } = await supabase.rpc("set_legal_project_rules", {
      p_project_id: projectId,
      p_sacem_managed_outside: rules.sacemManagedOutside as boolean,
      p_artist_nature: rules.artistNature as string,
      p_beatmaker_nature: rules.beatmakerNature as string,
    });
    if (error) return failed("rules", error.message);
  }

  // 2. Every agreement still open.
  const [{ rows }, guestTemplate] = await Promise.all([
    loadAgreements(project, access),
    readGuestTemplate(projectId),
  ]);
  const main = mainArtistOf(project);
  for (const row of rows) {
    if (!isToDecide(row)) continue;
    const isMain =
      isMainArtist(main, { name: row.name }) ||
      (main !== null && normalizeSearch(main.name) === row.key);
    const chosen = choices[row.key];
    const rule = ruleNatureOf(rules, row);
    const decision: SlotChoice | null = isMain
      ? { decision: "not_needed", reason: t.mainReason(row.name) }
      : chosen
        ? chosen
        : rule
          ? { decision: "agreement", nature: rule }
          : null;
    if (!decision) continue;
    // The participation's template the direction chose, for whom the rule
    // settles (Sacha, 03/12/2026); none yet: chosen later, nothing waits.
    const template =
      !isMain &&
      !chosen &&
      decision.decision === "agreement" &&
      decision.nature === "participation" &&
      row.contactId &&
      row.formRoles.includes("performer")
        ? (guestTemplate?.id ?? null)
        : null;
    const { error } = await decide(supabase, projectId, {
      key: row.key,
      contactId: row.contactId,
      roles: row.formRoles,
      decision,
      template,
    });
    if (error) return failed("decide", error.message);
  }

  // 3. Each live son's contracts (a collective's titles; none otherwise), as proposed (who it has).
  const [titles, needs, proposals] = await Promise.all([
    legalProjectTitles(projectId),
    loadTitleContractNeeds(projectId),
    loadTitleContractProposals(projectId),
  ]);
  for (const title of titles) {
    if (title.status === "abandoned" || needs.get(title.id)?.confirmed)
      continue;
    const { error } = await supabase.rpc("confirm_title_contract_needs", {
      p_title_id: title.id,
      p_kinds: proposals.get(title.id) ?? [],
    });
    if (error) return failed("title needs", error.message);
  }

  // 4. The dossier, once every question has its answer.
  const [intake, intakeRow, plan] = await Promise.all([
    loadIntake(project),
    legalIntakeRow(projectId),
    legalPlanRow(projectId),
  ]);
  if (intake.questions.some((q) => !q.answered))
    return { ok: false, error: open };
  if (intakeRow.data?.status !== "confirmed") {
    const { error } = await supabase.rpc("confirm_legal_intake", {
      p_project_id: projectId,
    });
    if (error) return failed("intake", error.message);
  }

  // 5. The plan, generated with it (every démarche kept).
  if (!plan.data?.launched_at) {
    const launched = await launchLegalPlan(projectId, []);
    if (!launched.ok) return { ok: false, error: launched.error };
  }

  revalidatePath(routes.projectLegal(projectId), "layout");
  revalidatePath(routes.projectWork(projectId));
  return { ok: true };
}
