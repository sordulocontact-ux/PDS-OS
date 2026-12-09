import "server-only";

import {
  budgetLink,
  budgetsLink,
  type BatchDraft,
} from "@/lib/assistant/draft-batch";
import { spendTargetOf } from "@/lib/assistant/draft-records";
import { foldName } from "@/lib/assistant/fuzzy-name";
import { resolveTarget } from "@/lib/assistant/spend-target";
import { saveBudgetLine } from "@/lib/budget/actions";
import {
  createCostCenter,
  importBudgetLines,
} from "@/lib/finance/budget-actions";
import {
  importRowsInput,
  parseBudgetImport,
} from "@/lib/finance/budget-import";
import type { EnvelopeKind } from "@/lib/finance/envelopes";
import { assistantFinanceDrafts } from "@/lib/i18n/fr/assistant-finance-drafts";
import { todayInParis } from "@/lib/insights/dates";
import { parseEurosToCents } from "@/lib/projects/schemas";
import { createClient } from "@/lib/supabase/server";

export type BatchOutcome =
  | {
      ok: true;
      link: { label: string; href: string };
      // Already there before: nothing written (Sacha, 07/12/2026: « il doit
      // regarder avant »).
      already?: boolean;
      // Lines of an import already in the budget, left out.
      skipped?: number;
    }
  | { ok: false; error: string };

/**
 * A draft of PO saved as its form left unchanged would save it (same
 * actions, same defaults, the reader's session and RLS): by « Valider »
 * (DraftBatchCard), or at once by the tool when it is complete and checked
 * (Sacha, 07/12/2026, docs/ASSISTANT.md § 3 bis). Looked at first: a budget
 * of that name, a spend already in its budget (same label, amount and due
 * day) is never written twice, so a reload, a second « Valider » or the
 * same table asked again add nothing. A spend finds a budget saved before
 * it by its name.
 */
export async function saveDraft(draft: BatchDraft): Promise<BatchOutcome> {
  if (draft.kind === "costCenter") {
    const there = await costCenterNamed(draft.values.name);
    if (there)
      return {
        ok: true,
        link: budgetLink({ kind: "cost_center", id: there.id }, there.name),
        already: true,
      };
    const result = await createCostCenter({
      name: draft.values.name,
      amount: draft.values.amount,
    });
    return result.ok ? { ok: true, link: budgetsLink() } : result;
  }
  if (draft.kind === "spendImport") {
    const { target } = await resolveTarget(draft.target);
    if (!target || target.kind === "off_budget")
      return {
        ok: false,
        error: assistantFinanceDrafts.budgetMissing(draft.target.label),
      };
    const link = budgetLink(target, target.label);
    const rows = parseBudgetImport(draft.text).rows;
    const there = await linesThere(target.kind, target.id);
    const fresh = rows.filter((r) => !take(there, r.label, r.cents, r.dueOn));
    if (fresh.length === 0) return { ok: true, link, already: true };
    const result = await importBudgetLines({
      kind: target.kind,
      id: target.id,
      rows: importRowsInput(fresh),
    });
    return result.ok
      ? { ok: true, link, skipped: rows.length - fresh.length }
      : result;
  }
  const wanted = spendTargetOf(draft);
  const { target } = await resolveTarget(wanted);
  if (!target)
    return {
      ok: false,
      error: assistantFinanceDrafts.budgetMissing(wanted.label),
    };
  const link = budgetLink(target, target.label);
  const v = draft.values;
  const cents = parseEurosToCents(v.amount);
  if (target.kind !== "off_budget" && typeof cents === "number") {
    const there = await linesThere(target.kind, target.id);
    if (take(there, v.label, cents, v.dueOn || null))
      return { ok: true, link, already: true };
  }
  // The form's defaults (BudgetLineForm): today, 20 % VAT, « Prévu ».
  const result = await saveBudgetLine(
    { kind: target.kind, id: target.id },
    {
      label: v.label,
      amount: v.amount,
      status: v.status ?? "planned",
      spentOn: todayInParis(),
      family: v.family ?? "",
      note: v.note,
      vatBp: 2000,
      supplierName: v.supplierName ?? "",
      dueOn: v.dueOn ?? "",
    },
  );
  return result.ok ? { ok: true, link } : result;
}

/** An « autre budget » of that name (lower(name), as the database). */
async function costCenterNamed(name: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("finance_cost_centers")
    .select("id, name")
    .is("archived_at", null);
  if (error) console.error("costCenterNamed:", error.message);
  const key = name.trim().toLowerCase();
  return (data ?? []).find((c) => c.name.trim().toLowerCase() === key) ?? null;
}

const OWNER = {
  project: "project_id",
  artist: "artist_id",
  cost_center: "cost_center_id",
} as const;

const lineKey = (label: string, cents: number, dueOn: string | null) =>
  `${foldName(label)}|${cents}|${dueOn ?? ""}`;

/** The spends already in a budget, counted by label, amount and due day. */
async function linesThere(kind: EnvelopeKind, id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("budget_lines")
    .select("label, amount_cents, due_on")
    .eq(OWNER[kind], id);
  if (error) console.error("linesThere:", error.message);
  const there = new Map<string, number>();
  for (const l of data ?? []) {
    const k = lineKey(l.label, l.amount_cents, l.due_on);
    there.set(k, (there.get(k) ?? 0) + 1);
  }
  return there;
}

/** True when that spend is already there (and counts it as matched: two
 * same rows in a table, one already there, add the second). */
function take(
  there: Map<string, number>,
  label: string,
  cents: number,
  dueOn: string | null,
) {
  const k = lineKey(label, cents, dueOn);
  const n = there.get(k) ?? 0;
  if (n === 0) return false;
  there.set(k, n - 1);
  return true;
}
