"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { DEFAULT_PITCH_PLATFORMS } from "@/lib/activations/pitch/model";
import { isPlatform } from "@/lib/design/sheet-fields";
import { routes } from "@/lib/auth/redirects";
import { fr } from "@/lib/i18n/fr";
import { isTimingKind, type TimingKind } from "@/lib/marketing/planche/types";
import { todayInParis } from "@/lib/insights/dates";
import { withOutcome } from "@/lib/journey/outcome";
import { canEditProject } from "@/lib/projects/edit-access";
import { getProject } from "@/lib/projects/queries";
import { addDays } from "@/lib/strategy/calendar";
import { dbWrite } from "@/lib/strategy/write";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

import { activationKindOf } from "./kinds";
import { findAction, loadMarketingActions } from "./load";
import { actionName } from "./types";

// The gestures an action adds to the ones it reuses (the Fiche's, the
// production's, the activation's): starting its Fiche, starting its
// activation (« Préparer l'action », « Programmer la publication »). The
// owner only (RLS: start_design, design_deliverables, marketing_activations).

const t = fr.marketingActions;
const invalid = { ok: false as const, error: fr.framing.errors.invalid_input };

async function ownedAction(projectId: string, actionId: string) {
  if (
    !z.uuid().safeParse(projectId).success ||
    !z.uuid().safeParse(actionId).success
  )
    return null;
  const access = await requireApproved();
  const project = await getProject(projectId);
  if (!project || !canEditProject(access, project)) return null;
  const action = findAction(await loadMarketingActions(projectId), actionId);
  return action ? { access, project, action } : null;
}

/** « Commencer la fiche »: the Conception opened (start_design, once), and
 * a content still without its Conception deliverable gets one (its Fiche
 * follows, design_deliverables_sheet). */
export async function startActionFiche(
  projectId: string,
  actionId: string,
): Promise<WriteResult> {
  const found = await ownedAction(projectId, actionId);
  if (!found) return invalid;
  const { action } = found;
  return withOutcome(projectId, ["marketing"], t.todo.startFiche, async () => {
    const supabase = await createClient();
    const started = await supabase.rpc("start_design", {
      p_project_id: projectId,
    });
    if (started.error) return dbWrite(started.error);
    if (!action.refs.designDeliverableId) {
      const { data: org } = await supabase
        .from("projects")
        .select("organization_id")
        .eq("id", projectId)
        .single();
      const { error } = await supabase.from("design_deliverables").insert({
        project_id: projectId,
        organization_id: org?.organization_id ?? "",
        origin: "manual",
        title: action.name,
        lever_id: action.refs.leverIds[0] ?? null,
        note: t.source,
      });
      if (error) return dbWrite(error);
    }
    revalidatePath(routes.project(projectId), "layout");
    return { ok: true };
  });
}

/**
 * « Préparer l'action » (a campaign) or « Programmer la publication » (a
 * content once delivered): its activation, with the project's owner in
 * charge and its date as the due date when it may be one (between today and
 * the end of the campaign, checked again in SQL); a content is launched at
 * once (its content is delivered: marketing_activation_content_gate).
 */
export async function startActionActivation(
  projectId: string,
  actionId: string,
): Promise<WriteResult> {
  const found = await ownedAction(projectId, actionId);
  if (!found) return invalid;
  const { action, project, access } = found;
  if (action.refs.activationId) return invalid;
  const content = action.family === "content";
  const today = todayInParis();
  const end = project.dueDate ? addDays(project.dueDate, 28) : null;
  const due =
    action.date && action.date >= today && (!end || action.date <= end)
      ? action.date
      : null;
  const kind = activationKindOf(action.type);
  return withOutcome(
    projectId,
    ["marketing"],
    content ? t.done.published : t.done.prepared,
    async () => {
      const supabase = await createClient();
      const { data: org } = await supabase
        .from("projects")
        .select("organization_id")
        .eq("id", projectId)
        .single();
      const { data, error } = await supabase
        .from("marketing_activations")
        .insert({
          project_id: projectId,
          organization_id: org?.organization_id ?? "",
          kind,
          mode: kind === "influence" || kind === "press" ? "internal" : null,
          // Read outside its row (Calendrier, Bilan): it says its title.
          title: actionName(action),
          description: action.description,
          source_kind: action.refs.strategyDeliverableId
            ? "deliverable"
            : "lever",
          deliverable_id: action.refs.strategyDeliverableId,
          lever_id: action.refs.leverIds[0] ?? null,
          owner_person_id: access.personId,
          due_on: due,
        })
        .select("id")
        .single();
      if (error || !data) return dbWrite(error);
      // A playlists pitch starts with Spotify, Apple Music and Deezer
      // chosen (Sacha, 07/12/2026), unticked at will.
      if (action.type === "pitch") {
        const chosen = await supabase.rpc("set_pitch_platforms", {
          p_activation_id: data.id,
          p_platforms: DEFAULT_PITCH_PLATFORMS,
        });
        if (chosen.error) return dbWrite(chosen.error);
      }
      if (content && due) {
        const launched = await supabase
          .from("marketing_activations")
          .update({ status: "in_progress" })
          .eq("id", data.id);
        if (launched.error) return dbWrite(launched.error);
      }
      revalidatePath(routes.project(projectId), "layout");
      return { ok: true };
    },
  );
}

const dayShift = (n: number | null | undefined) =>
  n == null || (Number.isInteger(n) && Math.abs(n) <= 365);

/**
 * A card moved on the Marketing page's Planche (decision of 05/12/2026):
 * after the Stratégie's validation the owner dates or moves an action
 * without going back through the direction — its release and its J-n, its
 * sort and a period's end (12/12/2026; `timing` undefined keeps its sort,
 * `endOffsetDays` undefined a period's length). move_marketing_action
 * checks the owner and the validated Stratégie. Adding, removing or
 * changing a budget still goes through the Brief.
 */
export async function moveMarketingAction(
  projectId: string,
  ref: { kind: "deliverable" | "lever"; id: string },
  releaseId: string | null,
  offsetDays: number | null,
  timing?: TimingKind,
  endOffsetDays?: number | null,
): Promise<WriteResult> {
  const ok =
    z.uuid().safeParse(projectId).success &&
    (ref.kind === "deliverable" || ref.kind === "lever") &&
    z.uuid().safeParse(ref.id).success &&
    (releaseId === null || z.uuid().safeParse(releaseId).success) &&
    dayShift(offsetDays) &&
    dayShift(endOffsetDays) &&
    (timing === undefined || isTimingKind(timing)) &&
    (endOffsetDays == null ||
      (offsetDays !== null && endOffsetDays >= offsetDays));
  if (!ok) return invalid;
  await requireApproved();
  const supabase = await createClient();
  const { error } = await supabase.rpc("move_marketing_action", {
    p_kind: ref.kind,
    p_id: ref.id,
    p_release_id: releaseId,
    p_offset_days: offsetDays,
    p_end_offset_days: endOffsetDays ?? null,
    p_timing_kind: timing ?? null,
  });
  if (error) return dbWrite(error);
  revalidatePath(routes.project(projectId), "layout");
  return { ok: true };
}

/**
 * The platforms of a Fiche written before 07/12/2026, named where they are
 * needed (the publication) by the project's owner without reopening the
 * Fiche (set_design_sheet_platforms: an empty list only).
 */
export async function setActionPlatforms(
  projectId: string,
  sheetId: string,
  platforms: string[],
): Promise<WriteResult> {
  const ok =
    z.uuid().safeParse(projectId).success &&
    z.uuid().safeParse(sheetId).success &&
    platforms.length > 0 &&
    platforms.every(isPlatform);
  if (!ok) return { ok: false, error: t.publish.platformsRequired };
  await requireApproved();
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_design_sheet_platforms", {
    p_sheet_id: sheetId,
    p_platforms: platforms,
  });
  if (error) return dbWrite(error);
  revalidatePath(routes.project(projectId), "layout");
  return { ok: true };
}
