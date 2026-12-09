/**
 * What the review panel of PO's finance drafts says (docs/ASSISTANT.md § 3
 * bis): a spend of any budget, a new budget, several spends to import. The
 * forms themselves keep their own texts (budget, finance-budgets).
 */
export const assistantFinanceDrafts = {
  // The « autre budget » of a draft is not found by its name when the panel
  // opens: the one proposed before it was not saved.
  budgetMissing: (name: string) => `Enregistrez d'abord le budget « ${name} ».`,
  // Links under a saved draft.
  savedLabels: {
    budgets: "Budgets",
    offBudget: "Hors budget",
  },
} as const;
