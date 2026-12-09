"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { failure, refresh } from "@/lib/finance/write-helpers";
import { financePlanning } from "@/lib/i18n/fr/finance-planning";
import { createClient } from "@/lib/supabase/server";
import { formatDay } from "@/lib/utils/day";
import type { WriteResult } from "@/lib/utils/write-result";

// Finance › Planning (Ibé, 30/11/2026: « glisser pour déplacer, sauf les
// charges récurrentes »): a spend still to pay or an income still awaited
// put on another day, by a drag or by « Changer la date » in its record.
// Written with the reader's session: the RLS of budget_lines and
// finance_incomes lets whoever manages the Finance change them; the code
// only refuses what keeps its day (paid, born of a recurring charge,
// following an invoice, cancelled or received).

const t = financePlanning.move.errors;

const moveInput = z.object({
  kind: z.enum(["spend", "income"]),
  id: z.uuid(),
  day: z.iso.date(),
});

export type MoveToDayInput = z.input<typeof moveInput>;

type Client = Awaited<ReturnType<typeof createClient>>;

/** Puts a spend not paid or an awaited income on `day`. */
export async function moveToDay(input: MoveToDayInput): Promise<WriteResult> {
  const access = await requireApproved();
  const p = moveInput.safeParse(input);
  if (!p.success) return { ok: false, error: t.invalid };
  if (!can(access, "manage_finance")) return { ok: false, error: t.forbidden };
  const supabase = await createClient();
  return p.data.kind === "spend"
    ? moveSpend(supabase, p.data.id, p.data.day)
    : moveIncome(supabase, p.data.id, p.data.day);
}

// The day of a spend not paid is its due day, else its own day (spendDay,
// finance_lines' upcoming): the one that carries it moves.
async function moveSpend(
  supabase: Client,
  id: string,
  day: string,
): Promise<WriteResult> {
  const { data: line, error } = await supabase
    .from("budget_lines")
    .select(
      "status, due_on, recurring_charge_id, invoice_id, project_id, artist_id",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) return failure(error, "moveSpend");
  if (!line) return { ok: false, error: t.missing };
  if (line.status === "paid") return { ok: false, error: t.paid };
  if (line.recurring_charge_id) return { ok: false, error: t.recurring };
  // Its day is the invoice's due day (finance_lines).
  if (line.invoice_id) return { ok: false, error: t.followsInvoice };

  const { data, error: written } = await supabase
    .from("budget_lines")
    .update(line.due_on ? { due_on: day } : { spent_on: day })
    .eq("id", id)
    .neq("status", "paid")
    .is("recurring_charge_id", null)
    .select("id");
  if (written) return failure(written, "moveSpend");
  // RLS hides a refused update: no row back means no right.
  if (!data?.length) return { ok: false, error: t.forbidden };
  if (line.project_id)
    revalidatePath(routes.project(line.project_id), "layout");
  if (line.artist_id) revalidatePath(routes.artist(line.artist_id), "layout");
  revalidatePath(routes.expenses);
  refresh();
  return { ok: true, done: financePlanning.move.done };
}

// The day of an income is its invoice's due day, else the day expected
// (awaitedOn); a due day never before the invoice (finance_incomes_due_check).
async function moveIncome(
  supabase: Client,
  id: string,
  day: string,
): Promise<WriteResult> {
  const { data: income, error } = await supabase
    .from("finance_incomes")
    .select(
      "amount_cents, cancelled_at, invoiced_on, due_on, receipts:finance_receipts(amount_cents), credits:finance_credit_notes(amount_cents)",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) return failure(error, "moveIncome");
  if (!income) return { ok: false, error: t.missing };
  if (income.cancelled_at) return { ok: false, error: t.cancelled };
  const sum = (rows: { amount_cents: number }[] | null) =>
    (rows ?? []).reduce((s, r) => s + Number(r.amount_cents), 0);
  const left =
    Number(income.amount_cents) - sum(income.receipts) - sum(income.credits);
  if (left <= 0) return { ok: false, error: t.settled };
  if (income.due_on && income.invoiced_on && day < income.invoiced_on)
    return {
      ok: false,
      error: t.beforeInvoice(formatDay(income.invoiced_on, { weekday: false })),
    };

  const { data, error: written } = await supabase
    .from("finance_incomes")
    .update(income.due_on ? { due_on: day } : { expected_on: day })
    .eq("id", id)
    .is("cancelled_at", null)
    .select("id");
  if (written) return failure(written, "moveIncome");
  if (!data?.length) return { ok: false, error: t.forbidden };
  refresh();
  return { ok: true, done: financePlanning.move.done };
}
