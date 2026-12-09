"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { RECURRING_FREQUENCIES } from "@/lib/finance/recurring";
import {
  optionalDay,
  optionalId,
  optionalText,
  positiveEuros,
  refresh,
} from "@/lib/finance/write-helpers";
import { financeRecurring } from "@/lib/i18n/fr/finance-recurring";
import { createClient } from "@/lib/supabase/server";
import { parisPlace } from "@/lib/utils/calendar-period";
import type { WriteResult } from "@/lib/utils/write-result";

const t = financeRecurring.errors;
const done = financeRecurring.done;

// The recurring charges of Finance: with the session, the rules in SQL
// (manage_finance, one envelope; never « hors budget » for a new charge since
// 30/11/2026, the SQL still allowing it for the charges already there; the
// due days born as spends by finance_generate_recurring:
// 20261130100101_finance_recurring_charges.sql). A change never touches the
// spends already born; a charge is stopped, never deleted.

const targetInput = z.union([
  z.object({ kind: z.literal("cost_center"), id: z.uuid() }),
  // « Hors budget »: read and kept only for a charge already there
  // (createRecurringCharge and updateRecurringCharge refuse the rest).
  z.object({ kind: z.literal("off_budget"), id: z.literal("").optional() }),
]);

const chargeFields = z.object({
  label: z.string().trim().min(1).max(200),
  // In euros, as the spend form types it (HT).
  amount: positiveEuros,
  vatBp: z.number().int().min(0).max(10000).nullable(),
  target: targetInput,
  supplierContactId: optionalId,
  supplierName: optionalText(200),
  frequency: z.enum(RECURRING_FREQUENCIES),
  firstOn: z.iso.date(),
  endsOn: optionalDay,
  autopaid: z.boolean(),
});
export type RecurringChargeInput = z.input<typeof chargeFields>;

const updateFields = chargeFields.extend({ id: z.uuid() });
export type RecurringChargeUpdate = z.input<typeof updateFields>;

/** The columns written, from what the form sent. */
function values(input: z.output<typeof chargeFields>) {
  return {
    label: input.label,
    amount_cents: input.amount,
    vat_bp: input.vatBp,
    cost_center_id:
      input.target.kind === "cost_center" ? input.target.id : null,
    off_budget: input.target.kind === "off_budget",
    supplier_contact_id: input.supplierContactId,
    // A name only when no contact is linked (PersonPickerField).
    supplier_name: input.supplierContactId ? null : input.supplierName,
    frequency: input.frequency,
    first_on: input.firstOn,
    ends_on: input.endsOn,
    autopaid: input.autopaid,
  };
}

function failure(error: { code?: string; message: string }, where: string) {
  if (error.code === "42501" || error.message.includes("row-level security"))
    return { ok: false as const, error: t.forbidden };
  console.error(`${where}:`, error.message);
  return { ok: false as const, error: t.generic };
}

function refreshAll() {
  refresh();
  // The spends born show with the others.
  revalidatePath(routes.expenses);
}

/** The due days already come, as spends, right away (else tonight). */
async function generate(
  supabase: Awaited<ReturnType<typeof createClient>>,
  chargeId: string,
  doneText: string,
): Promise<WriteResult> {
  const { error } = await supabase.rpc("finance_generate_recurring", {
    p_charge_id: chargeId,
  });
  refreshAll();
  if (error) {
    console.error("finance_generate_recurring:", error.message);
    return { ok: true, notice: t.notGenerated };
  }
  return { ok: true, done: doneText };
}

async function writer() {
  const access = await requireApproved();
  return access.organizationId && can(access, "manage_finance")
    ? access.organizationId
    : null;
}

/** « Nouvelle charge récurrente »: its due days from today on become spends. */
export async function createRecurringCharge(
  input: RecurringChargeInput,
): Promise<WriteResult> {
  const organizationId = await writer();
  if (!organizationId) return { ok: false, error: t.forbidden };
  const p = chargeFields.safeParse(input);
  if (!p.success) return { ok: false, error: t.invalid };
  if (p.data.endsOn && p.data.endsOn < p.data.firstOn)
    return { ok: false, error: t.endsBeforeFirst };
  // Everything goes in a budget (Ibé, 30/11/2026).
  if (p.data.target.kind === "off_budget")
    return { ok: false, error: t.offBudgetNew };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("finance_recurring_charges")
    .insert({ ...values(p.data), organization_id: organizationId })
    .select("id")
    .single();
  if (error) return failure(error, "createRecurringCharge");
  return generate(supabase, data.id, done.created);
}

/** A charge changed: the due days not born yet follow, the spends already
 * born stay as they are. */
export async function updateRecurringCharge(
  input: RecurringChargeUpdate,
): Promise<WriteResult> {
  if (!(await writer())) return { ok: false, error: t.forbidden };
  const p = updateFields.safeParse(input);
  if (!p.success) return { ok: false, error: t.invalid };
  if (p.data.endsOn && p.data.endsOn < p.data.firstOn)
    return { ok: false, error: t.endsBeforeFirst };
  const supabase = await createClient();
  // Off budget only if the charge already is (and then it may stay, until it
  // is ranged in a budget); never moved there from a budget.
  if (p.data.target.kind === "off_budget") {
    const { data: current, error: readError } = await supabase
      .from("finance_recurring_charges")
      .select("off_budget")
      .eq("id", p.data.id)
      .maybeSingle();
    if (readError) return failure(readError, "updateRecurringCharge");
    if (!current) return { ok: false, error: t.notFound };
    if (!current.off_budget) return { ok: false, error: t.offBudgetNew };
  }
  const { data, error } = await supabase
    .from("finance_recurring_charges")
    .update(values(p.data))
    .eq("id", p.data.id)
    .select("id");
  if (error) return failure(error, "updateRecurringCharge");
  // RLS hides a refused update: no row back means gone or no right.
  if (!data?.length) return { ok: false, error: t.notFound };
  return generate(supabase, p.data.id, done.changed);
}

/** « Arrêter »: its last day is today; it stays readable, its spends too. */
export async function stopRecurringCharge(id: string): Promise<WriteResult> {
  if (!(await writer())) return { ok: false, error: t.forbidden };
  const p = z.uuid().safeParse(id);
  if (!p.success) return { ok: false, error: t.invalid };
  const supabase = await createClient();
  const { data: charge, error: readError } = await supabase
    .from("finance_recurring_charges")
    .select("ends_on")
    .eq("id", p.data)
    .maybeSingle();
  if (readError) return failure(readError, "stopRecurringCharge");
  if (!charge) return { ok: false, error: t.notFound };
  const today = parisPlace(new Date()).day;
  // Already over: nothing to move (never a later end).
  if (charge.ends_on && charge.ends_on <= today)
    return { ok: true, done: done.stopped };
  const { data, error } = await supabase
    .from("finance_recurring_charges")
    .update({ ends_on: today })
    .eq("id", p.data)
    .select("id");
  if (error) return failure(error, "stopRecurringCharge");
  if (!data?.length) return { ok: false, error: t.forbidden };
  refreshAll();
  return { ok: true, done: done.stopped };
}
