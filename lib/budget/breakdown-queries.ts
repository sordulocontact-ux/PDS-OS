import "server-only";

import { z } from "zod";

import {
  BREAKDOWN_STATUSES,
  type BreakdownReview,
} from "@/lib/budget/breakdown";
import { personName } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";

export type BreakdownPart = { id: string; name: string; amountCents: number };

const approvedLines = z.array(
  z.object({ id: z.string(), label: z.string(), cents: z.number() }),
);

/** The categories of a project's budget and where its breakdown stands,
 * read with the session (20270101220101_project_budget_breakdown.sql). */
export async function loadBreakdown(projectId: string): Promise<{
  parts: BreakdownPart[];
  review: BreakdownReview;
  error: boolean;
}> {
  const supabase = await createClient();
  const [parts, row] = await Promise.all([
    supabase
      .from("finance_budget_parts")
      .select("id, name, amount_cents")
      .eq("target_kind", "project")
      .eq("target_id", projectId)
      .order("created_at")
      .order("id"),
    supabase
      .from("project_budget_breakdowns")
      .select(
        "status, submitted_by, reason, approved_lines, decider:people!project_budget_breakdowns_decided_by_fkey(first_name, last_name)",
      )
      .eq("project_id", projectId)
      .maybeSingle(),
  ]);
  for (const [name, result] of Object.entries({ parts, row }))
    if (result.error)
      console.error(`loadBreakdown (${name}):`, result.error.message);
  const r = row.data;
  const approved = approvedLines.safeParse(r?.approved_lines);
  return {
    parts: (parts.data ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      amountCents: Number(p.amount_cents),
    })),
    review: {
      status: BREAKDOWN_STATUSES.find((s) => s === r?.status) ?? "draft",
      submittedBy: r?.submitted_by ?? null,
      decidedByName: r?.decider
        ? personName(r.decider.first_name, r.decider.last_name)
        : null,
      reason: r?.reason ?? null,
      approved: approved.success ? approved.data : null,
    },
    error: Boolean(parts.error || row.error),
  };
}
