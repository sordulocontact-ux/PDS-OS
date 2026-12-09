// Several drafts of one answer shown one at a time, each validated with one
// click instead of a form (Sacha, 07/12/2026, docs/ASSISTANT.md § 3 bis). Only the drafts whose form would add nothing: a budget with its
// name and envelope, a spend with its label and amount, the lines of a
// budget all read. Client-safe.

import type { DraftProposal } from "@/lib/assistant/drafts";
import type {
  BudgetLineDraft,
  CostCenterDraft,
  SpendImportDraft,
} from "@/lib/assistant/draft-records";
import { routes } from "@/lib/auth/redirects";
import type { BudgetTarget } from "@/lib/budget/types";
import { parseBudgetImport } from "@/lib/finance/budget-import";
import { assistantFinanceDrafts } from "@/lib/i18n/fr/assistant-finance-drafts";
import { assistantRecords } from "@/lib/i18n/fr/assistant-records";

export type BatchDraft = CostCenterDraft | BudgetLineDraft | SpendImportDraft;

/** A draft saved as proposed, without its form: every required value is
 * there (« Autre » as a spend's kind asks what it is: the form). */
export function isBatchable(
  proposal: DraftProposal,
): proposal is DraftProposal & { draft: BatchDraft } {
  const { draft } = proposal;
  if (draft.kind === "costCenter")
    return Boolean(draft.values.name.trim() && draft.values.amount.trim());
  if (draft.kind === "spendImport") {
    // Every line read, none left aside: else the import form shows why.
    const { rows, problems } = parseBudgetImport(draft.text);
    return rows.length > 0 && problems.length === 0;
  }
  if (draft.kind === "budgetLine")
    return Boolean(
      draft.values.label.trim() &&
      draft.values.amount.trim() &&
      draft.values.family !== "other",
    );
  return false;
}

/** Where a saved spend is seen: the page of its budget. */
export function budgetLink(target: BudgetTarget, label: string) {
  const t = assistantFinanceDrafts.savedLabels;
  switch (target.kind) {
    case "project":
      return { label, href: routes.projectBudget(target.id) };
    case "artist":
      return { label, href: routes.artistBudget(target.id) };
    case "cost_center":
      return { label, href: routes.financeBudget("centre", target.id) };
    case "off_budget":
      return { label: t.offBudget, href: routes.financeSpends };
  }
}

/** Where a saved budget is seen. */
export const budgetsLink = () => ({
  label: assistantFinanceDrafts.savedLabels.budgets,
  href: routes.financeBudgets,
});

/**
 * The drafts of one answer, split: the ones shown one at a time (two or more
 * batchable, one card) and the ones reviewed in their form, one card each.
 */
export function splitBatch<T extends { proposal: DraftProposal }>(
  drafts: T[],
): { batch: (T & { proposal: { draft: BatchDraft } })[]; single: T[] } {
  const batch = drafts.filter(
    (d): d is T & { proposal: { draft: BatchDraft } } =>
      isBatchable(d.proposal),
  );
  return batch.length >= 2
    ? { batch, single: drafts.filter((d) => !isBatchable(d.proposal)) }
    : { batch: [], single: drafts };
}

/** A draft's warnings in DraftBatchCard: « budget not created yet » goes
 * when that budget is in the same series, validated before it. */
export function batchWarnings(
  proposal: DraftProposal,
  batch: { proposal: DraftProposal }[],
): string[] {
  const created = new Set(
    batch.flatMap(({ proposal: p }) =>
      p.draft.kind === "costCenter"
        ? [assistantRecords.pendingBudget(p.draft.values.name)]
        : [],
    ),
  );
  return proposal.warnings.filter((w) => !created.has(w));
}
