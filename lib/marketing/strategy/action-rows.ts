import "server-only";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { findAction, loadMarketingActions } from "@/lib/marketing/actions/load";
import { actionStarted } from "@/lib/marketing/actions/types";
import {
  plancheTypeOf,
  typeFamily,
  type PlancheType,
  type TimingKind,
} from "@/lib/marketing/planche/types";
import { canEditProject } from "@/lib/projects/edit-access";
import { getProject } from "@/lib/projects/queries";
import type { dbWrite } from "@/lib/strategy/write";
import type { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// The rows an action of the Brief de sortie is written in (Marketing par
// action, docs/ARCHITECTURE.md § 8 nonies bis): a content is a line of
// strategy_deliverables, an action without content a lever with no
// deliverable; its estimate is its one planned budget line. Written with the
// session (RLS: strategy_is_editable, the owner for the budget).

type Db = Awaited<ReturnType<typeof createClient>>;

/** The project, when the person may write its Brief (its owner). */
export async function ownedProject(projectId: string) {
  if (!z.uuid().safeParse(projectId).success) return null;
  const access = await requireApproved();
  const project = await getProject(projectId);
  if (!project || !canEditProject(access, project)) return null;
  return project;
}

/** A write done: the project's pages read again. */
export const writeDone = (projectId: string): WriteResult => {
  revalidatePath(routes.project(projectId), "layout");
  return { ok: true };
};
type DbError = Parameters<typeof dbWrite>[0];

export type Target = { lever_id?: string; deliverable_id?: string };
export type Dates = {
  // Left out: kept as stored (a collective's single row).
  release_id?: string | null;
  release_offset_days: number | null;
  // Its sort and a period's end (12/12/2026); left out: kept as stored.
  timing_kind?: TimingKind;
  release_end_offset_days?: number | null;
};

/** A lever's family, as the Stratégie's dimensions read it. */
export const leverFamily = (type: PlancheType) =>
  typeFamily(type) === "content"
    ? "creation_content"
    : type === "event"
      ? "experiences_activations"
      : type === "other"
        ? "other"
        : "promotion_distribution";

/** The action's estimate: its one planned line, written or created. */
export async function setEstimate(
  db: Db,
  project: { id: string; organizationId: string },
  target: Target,
  name: string,
  cents: number | null,
): Promise<DbError> {
  if (cents === null) return null;
  let query = db
    .from("budget_lines")
    .select("id")
    .eq("project_id", project.id)
    .eq("status", "planned");
  query = target.deliverable_id
    ? query.eq("deliverable_id", target.deliverable_id)
    : query.eq("lever_id", target.lever_id ?? "").is("deliverable_id", null);
  const { data } = await query.limit(1).maybeSingle();
  if (data)
    return (
      await db
        .from("budget_lines")
        .update({ amount_cents: cents })
        .eq("id", data.id)
    ).error;
  if (cents === 0) return null;
  return (
    await db.from("budget_lines").insert({
      project_id: project.id,
      organization_id: project.organizationId,
      label: name,
      amount_cents: cents,
      status: "planned",
      ...target,
    })
  ).error;
}

/** A new action without content: a lever « sans livrable ». */
export async function insertLever(
  db: Db,
  project: { id: string; organizationId: string },
  row: { name: string; type: PlancheType; dates: Dates; needId?: string },
) {
  const res = await db
    .from("levers")
    .insert({
      project_id: project.id,
      organization_id: project.organizationId,
      label: row.name,
      family: leverFamily(row.type),
      action_type: row.type,
      state: "selected",
      review_status: "confirmed",
      source_type: "manual",
      no_deliverables: typeFamily(row.type) === "campaign",
      ...row.dates,
      ...(row.needId ? { need_id: row.needId } : {}),
    })
    .select("id")
    .single();
  return { id: res.data?.id ?? null, error: res.error };
}

/** A new content: a line of strategy_deliverables. */
export async function insertDeliverable(
  db: Db,
  project: { id: string; organizationId: string },
  row: { name: string; type: PlancheType; dates: Dates; leverId?: string },
) {
  const res = await db
    .from("strategy_deliverables")
    .insert({
      project_id: project.id,
      organization_id: project.organizationId,
      title: row.name,
      action_type: row.type,
      ...row.dates,
      ...(row.leverId ? { lever_id: row.leverId } : {}),
    })
    .select("id")
    .single();
  return { id: res.data?.id ?? null, error: res.error };
}

/**
 * A content become an action without content (its type changed in its
 * panel, before anything started): a lever takes its name, dates and
 * planned budget lines, then the content line goes.
 */
export async function contentToLever(
  db: Db,
  project: { id: string; organizationId: string },
  deliverableId: string,
  row: { name: string; type: PlancheType; dates: Dates },
): Promise<{ target: Target; error: DbError }> {
  // A campaign's title cannot be written here (levers.title_id is not
  // granted): the content's release, kept, still says it for any title but
  // the first one released.
  let dates = row.dates;
  if (dates.release_id === undefined) {
    const { data, error } = await db
      .from("strategy_deliverables")
      .select("release_id")
      .eq("id", deliverableId)
      .single();
    if (error) return { target: {}, error };
    dates = { ...dates, release_id: data.release_id };
  }
  const lever = await insertLever(db, project, { ...row, dates });
  if (lever.error || !lever.id) return { target: {}, error: lever.error };
  const moved = await db
    .from("budget_lines")
    .update({ lever_id: lever.id, deliverable_id: null })
    .eq("deliverable_id", deliverableId)
    .eq("status", "planned");
  if (moved.error) return { target: {}, error: moved.error };
  const gone = await db
    .from("strategy_deliverables")
    .delete()
    .eq("id", deliverableId);
  return { target: { lever_id: lever.id }, error: gone.error };
}

/** What the Brief knows of an action already written: its type as shown,
 * and whether it started (its Fiche, production or activation exists). */
export async function actionNow(projectId: string, id: string) {
  const action = findAction(await loadMarketingActions(projectId), id);
  if (!action) return null;
  return {
    type: plancheTypeOf(action.type),
    started: actionStarted(action),
  };
}
