"use server";

import { z } from "zod";

import {
  isPlancheType,
  PLANCHE_TYPES,
  plancheTypeOf,
  TIMING_KINDS,
} from "@/lib/marketing/planche/types";
import {
  ownedProject,
  setEstimate,
  writeDone,
} from "@/lib/marketing/strategy/action-rows";
import { dbWrite } from "@/lib/strategy/write";
import { createClient } from "@/lib/supabase/server";
import type { WriteDone, WriteResult } from "@/lib/utils/write-result";

import { findAction, loadMarketingActions } from "./load";
import { failure, refused } from "./refusal";
import { removableLine } from "./removable";
import { contentScope } from "./removal";

// « Retirer du plan » from an action's page (Sacha 30/12/2026), and its
// « Annuler »: the row is read before it goes, then added again as new with
// the same words, title, release, days and estimate.
// remove_marketing_action and add_marketing_action check the owner, the
// validated Stratégie and the work done again.

const Day = z.number().int().min(-365).max(365).nullable();
const Removed = z
  .object({
    type: z.enum(PLANCHE_TYPES),
    name: z.string().min(1).max(200),
    titleId: z.uuid().nullable(),
    // Titles a new row cannot be born with: several, all, or none.
    scope: z
      .object({
        kind: z.enum(["all_titles", "titles", "none"]),
        titleIds: z.array(z.uuid()),
      })
      .nullable(),
    releaseId: z.uuid().nullable(),
    offsetDays: Day,
    endOffsetDays: Day,
    timing: z.enum(TIMING_KINDS).nullable(),
    estimateCents: z.number().int().min(0).nullable(),
  })
  .strict();
export type RemovedAction = z.infer<typeof Removed>;

const ids = (...values: string[]) =>
  values.every((v) => z.uuid().safeParse(v).success);

export async function removeActionFromPlan(
  projectId: string,
  actionId: string,
): Promise<
  (WriteDone & { removed: RemovedAction }) | { ok: false; error: string }
> {
  if (!ids(projectId, actionId)) return failure("invalid_input");
  if (!(await ownedProject(projectId))) return failure("not_the_project_owner");
  const action = findAction(await loadMarketingActions(projectId), actionId);
  if (!action) return failure("action_not_found");
  const line = await removableLine(action);
  if (!line) return failure("action_started");
  const supabase = await createClient();
  const columns =
    "action_type, release_id, release_offset_days, release_end_offset_days, timing_kind";
  const content = line.kind === "deliverable";
  let lines = supabase
    .from("budget_lines")
    .select("amount_cents")
    .eq("project_id", projectId)
    .eq("status", "planned");
  lines = content
    ? lines.eq("deliverable_id", line.id)
    : lines.eq("lever_id", line.id).is("deliverable_id", null);
  const [row, titles, budget] = await Promise.all([
    content
      ? supabase
          .from("strategy_deliverables")
          .select(`name:title, ${columns}`)
          .eq("id", line.id)
          .single()
      : supabase
          .from("levers")
          .select(`name:label, title_id, ${columns}`)
          .eq("id", line.id)
          .single(),
    content
      ? supabase
          .from("deliverable_titles")
          .select("scope, title_id")
          .eq("strategy_deliverable_id", line.id)
      : null,
    lines,
  ]);
  const error = row.error ?? titles?.error ?? budget.error;
  if (error || !row.data) return refused(error ?? {});
  const data = row.data as typeof row.data & { title_id?: string | null };
  const scope = titles
    ? contentScope(titles.data ?? [])
    : { titleId: data.title_id ?? null, scope: null };
  const removed = Removed.safeParse({
    type: isPlancheType(data.action_type)
      ? data.action_type
      : plancheTypeOf(action.type),
    name: data.name,
    ...scope,
    releaseId: data.release_id,
    offsetDays: data.release_offset_days,
    endOffsetDays: data.release_end_offset_days,
    timing: data.timing_kind,
    estimateCents: budget.data?.length
      ? budget.data.reduce((sum, b) => sum + b.amount_cents, 0)
      : null,
  });
  if (!removed.success) return failure("invalid_input");
  const gone = await supabase.rpc("remove_marketing_action", {
    p_kind: line.kind,
    p_id: line.id,
  });
  if (gone.error) return refused(gone.error);
  writeDone(projectId);
  return { ok: true, removed: removed.data };
}

export async function restoreRemovedAction(
  projectId: string,
  raw: RemovedAction,
): Promise<WriteResult> {
  const parsed = Removed.safeParse(raw);
  if (!parsed.success || !ids(projectId)) return failure("invalid_input");
  if (!(await ownedProject(projectId))) return failure("not_the_project_owner");
  const r = parsed.data;
  const supabase = await createClient();
  const { data: added, error } = await supabase
    .rpc("add_marketing_action", {
      p_project_id: projectId,
      p_action_type: r.type,
      p_name: r.name,
      p_title_id: r.titleId ?? undefined,
      p_offset_days: r.offsetDays ?? undefined,
      p_end_offset_days: r.endOffsetDays ?? undefined,
      p_timing_kind: r.timing ?? undefined,
    })
    .single();
  if (error) return refused(error);
  // From here the action is back: a failure below still shows it.
  writeDone(projectId);
  const content = added.kind === "deliverable";
  // add_marketing_action picks the release from the title: put back the one
  // the action counted its days from.
  const moved = await supabase.rpc("move_marketing_action", {
    p_kind: added.kind,
    p_id: added.id,
    p_release_id: r.releaseId,
    p_offset_days: r.offsetDays,
    p_end_offset_days: r.endOffsetDays,
    p_timing_kind: r.timing,
  });
  if (moved.error) return dbWrite(moved.error);
  if (r.scope && content) {
    const scoped = await supabase.rpc("set_marketing_title_scope", {
      p_scope: r.scope.kind,
      p_title_ids: r.scope.titleIds,
      p_strategy_deliverable_id: added.id,
    });
    if (scoped.error) return dbWrite(scoped.error);
  }
  const { data: row, error: orgError } = await supabase
    .from("projects")
    .select("organization_id")
    .eq("id", projectId)
    .single();
  if (orgError) return dbWrite(orgError);
  const estimate = await setEstimate(
    supabase,
    { id: projectId, organizationId: row.organization_id },
    content ? { deliverable_id: added.id } : { lever_id: added.id },
    r.name,
    r.estimateCents,
  );
  if (estimate) return dbWrite(estimate);
  return writeDone(projectId);
}
