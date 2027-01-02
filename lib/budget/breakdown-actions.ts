"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import {
  htOfTtc,
  PAYMENT_STATES,
  paymentStateOf,
  STATUS_OF_STATE,
} from "@/lib/budget/breakdown";
import { isBudgetStatus } from "@/lib/budget/types";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";
import { parseEurosToCents } from "@/lib/projects/schemas";
import { schedulePendingPushes } from "@/lib/notifications/push";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// The breakdown of a project's budget, written with the user's session: the
// rights and the circuit are in SQL (20270101220101).

const t = budgetBreakdown.errors;

function refresh(projectId: string) {
  revalidatePath(routes.project(projectId), "layout");
  revalidatePath(routes.expenses);
  revalidatePath(routes.finance, "layout");
}

function failure(
  error: { code?: string; message?: string },
  forbidden: string = t.forbidden,
): WriteResult {
  const message = error.message ?? "";
  const known: [string, string][] = [
    ["breakdown_empty", t.empty],
    ["breakdown_pending", t.pending],
    ["breakdown_not_pending", t.notPending],
    ["breakdown_changed", t.changed],
    ["same_person", t.samePerson],
    ["line_follows_invoice", t.followsInvoice],
  ];
  const hit = known.find(([code]) => message.includes(code));
  if (hit) return { ok: false, error: hit[1] };
  if (error.code === "23505") return { ok: false, error: t.nameTaken };
  if (error.code === "42501") return { ok: false, error: forbidden };
  console.error("budget breakdown:", error.code, message);
  return { ok: false, error: t.generic };
}

const name = z.string().trim().min(1).max(120);

/** « Ajouter une catégorie ». */
export async function addCategory(
  projectId: string,
  input: string,
): Promise<WriteResult> {
  const access = await requireApproved();
  const p = name.safeParse(input);
  if (!p.success) return { ok: false, error: t.name };
  if (!z.uuid().safeParse(projectId).success || !access.organizationId)
    return { ok: false, error: t.invalid };
  const supabase = await createClient();
  const { error } = await supabase.from("finance_budget_parts").insert({
    organization_id: access.organizationId,
    target_kind: "project",
    target_id: projectId,
    name: p.data,
    // What a category is worth is the sum of its lines.
    amount_cents: 0,
  });
  if (error) return failure(error);
  refresh(projectId);
  return { ok: true };
}

export async function renameCategory(
  projectId: string,
  id: string,
  input: string,
): Promise<WriteResult> {
  await requireApproved();
  const p = name.safeParse(input);
  if (!p.success) return { ok: false, error: t.name };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("finance_budget_parts")
    .update({ name: p.data })
    .eq("id", id)
    .eq("target_id", projectId)
    .select("id");
  if (error) return failure(error);
  if (!data.length) return { ok: false, error: t.forbidden };
  refresh(projectId);
  return { ok: true };
}

/** Its lines stay in the budget, in no category (foreign key). */
export async function removeCategory(
  projectId: string,
  id: string,
): Promise<WriteResult> {
  await requireApproved();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("finance_budget_parts")
    .delete()
    .eq("id", id)
    .eq("target_id", projectId)
    .select("id");
  if (error) return failure(error);
  if (!data.length) return { ok: false, error: t.forbidden };
  refresh(projectId);
  return { ok: true };
}

/** « Partir du modèle »: the categories and lines of Ibé's sheet, at 0 €,
 * in a budget not cut yet. */
export async function startFromTemplate(
  projectId: string,
): Promise<WriteResult> {
  const access = await requireApproved();
  const organizationId = access.organizationId;
  if (!z.uuid().safeParse(projectId).success || !organizationId)
    return { ok: false, error: t.invalid };
  const supabase = await createClient();
  const { count } = await supabase
    .from("finance_budget_parts")
    .select("id", { count: "exact", head: true })
    .eq("target_id", projectId);
  // A second click, or someone faster: never twice.
  if (count) return { ok: true };
  // One after the other: the categories keep the order of their creation.
  for (const category of budgetBreakdown.template) {
    const part = await supabase
      .from("finance_budget_parts")
      .insert({
        organization_id: organizationId,
        target_kind: "project",
        target_id: projectId,
        name: category.name,
        amount_cents: 0,
      })
      .select("id")
      .single();
    if (part.error) return failure(part.error);
    for (const label of category.lines) {
      const error = await insertLine(supabase, organizationId, projectId, {
        label,
        cents: 0,
        partId: part.data.id,
      });
      if (error) return failure(error);
    }
  }
  refresh(projectId);
  return { ok: true };
}

async function insertLine(
  supabase: Awaited<ReturnType<typeof createClient>>,
  organizationId: string,
  projectId: string,
  line: { label: string; cents: number; partId: string | null },
) {
  const { data, error } = await supabase
    .from("budget_lines")
    .insert({
      organization_id: organizationId,
      project_id: projectId,
      label: line.label,
      // Typed incl. tax, no VAT known yet: kept as typed.
      amount_cents: line.cents,
      status: "planned",
    })
    .select("id")
    .single();
  if (error) return error;
  if (!line.partId) return null;
  const filed = await supabase.rpc("assign_budget_part", {
    p_line_ids: [data.id],
    p_part_id: line.partId,
  });
  return filed.error;
}

/** A new line: its name, and its amount incl. tax (empty: 0 €, as a line
 * of the sheet still to price). */
export async function addLine(
  projectId: string,
  input: { partId: string | null; label: string; amount: string },
): Promise<WriteResult> {
  const access = await requireApproved();
  const label = z.string().trim().min(1).max(200).safeParse(input.label);
  if (!label.success) return { ok: false, error: t.name };
  const cents = parseEurosToCents(input.amount);
  if (cents === undefined) return { ok: false, error: t.amount };
  if (!z.uuid().safeParse(projectId).success || !access.organizationId)
    return { ok: false, error: t.invalid };
  const error = await insertLine(
    await createClient(),
    access.organizationId,
    projectId,
    { label: label.data, cents: cents ?? 0, partId: input.partId },
  );
  refresh(projectId);
  return error ? failure(error) : { ok: true };
}

const change = z.discriminatedUnion("field", [
  z.object({ field: z.literal("label"), value: z.string().trim().max(200) }),
  z.object({ field: z.literal("note"), value: z.string().trim().max(1000) }),
  z.object({ field: z.literal("amount"), value: z.string() }),
  z.object({ field: z.literal("state"), value: z.enum(PAYMENT_STATES) }),
]);

/** One cell of a line: its name, its detail, its amount incl. tax, its
 * state. The rest of the spend (VAT, supplier…) is left as it is. */
export async function changeLine(
  projectId: string,
  id: string,
  input: z.input<typeof change>,
): Promise<WriteResult> {
  await requireApproved();
  const p = change.safeParse(input);
  if (!p.success) return { ok: false, error: t.invalid };
  const supabase = await createClient();
  const { data: line } = await supabase
    .from("budget_lines")
    .select("vat_bp, status")
    .eq("id", id)
    .eq("project_id", projectId)
    .maybeSingle();
  if (!line) return { ok: false, error: t.forbidden };

  let values: {
    label?: string;
    note?: string | null;
    amount_cents?: number;
    status?: string;
  };
  switch (p.data.field) {
    case "label":
      if (!p.data.value) return { ok: false, error: t.name };
      values = { label: p.data.value };
      break;
    case "note":
      values = { note: p.data.value || null };
      break;
    case "amount": {
      const cents = parseEurosToCents(p.data.value);
      if (cents === undefined) return { ok: false, error: t.amount };
      values = { amount_cents: htOfTtc(cents ?? 0, line.vat_bp) };
      break;
    }
    case "state":
      // « Facturé » is already awaiting its payment: never put back.
      if (
        isBudgetStatus(line.status) &&
        paymentStateOf(line.status) === p.data.value
      )
        return { ok: true };
      values = { status: STATUS_OF_STATE[p.data.value] };
  }
  const { data, error } = await supabase
    .from("budget_lines")
    .update(values)
    .eq("id", id)
    .eq("project_id", projectId)
    .select("id");
  if (error) return failure(error);
  if (!data.length) return { ok: false, error: t.forbidden };
  refresh(projectId);
  return { ok: true };
}

/** A line filed in a category (the lines that had none). */
export async function fileLine(
  projectId: string,
  id: string,
  partId: string,
): Promise<WriteResult> {
  await requireApproved();
  const supabase = await createClient();
  const { error } = await supabase.rpc("assign_budget_part", {
    p_line_ids: [id],
    p_part_id: partId,
  });
  if (error) return failure(error);
  refresh(projectId);
  return { ok: true };
}

/** « Envoyer à valider »: the direction is notified. */
export async function submitBreakdown(projectId: string): Promise<WriteResult> {
  await requireApproved();
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_budget_breakdown", {
    p_project_id: projectId,
  });
  if (error) return failure(error);
  await schedulePendingPushes();
  refresh(projectId);
  return { ok: true };
}

export async function withdrawBreakdown(
  projectId: string,
): Promise<WriteResult> {
  await requireApproved();
  const supabase = await createClient();
  const { error } = await supabase.rpc("withdraw_budget_breakdown", {
    p_project_id: projectId,
  });
  if (error) return failure(error);
  refresh(projectId);
  return { ok: true };
}

/** The direction's answer. `seenCents`: the total on its screen. */
export async function decideBreakdown(
  projectId: string,
  input: { approve: boolean; reason: string; seenCents: number },
): Promise<WriteResult> {
  await requireApproved();
  const supabase = await createClient();
  const { error } = await supabase.rpc("decide_budget_breakdown", {
    p_project_id: projectId,
    p_approve: input.approve,
    p_reason: input.reason,
    p_seen_cents: input.seenCents,
  });
  if (error) {
    // Read again: the line that changed is on the screen.
    if (error.message.includes("breakdown_changed")) refresh(projectId);
    return failure(error, t.forbiddenDecision);
  }
  await schedulePendingPushes();
  refresh(projectId);
  return { ok: true };
}
