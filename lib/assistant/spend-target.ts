import "server-only";

import { z } from "zod";

import type { SpendTargetDraft } from "@/lib/assistant/draft-records";
import { foldName } from "@/lib/assistant/fuzzy-name";
import { loadExpenseTargets } from "@/lib/budget/target-actions";
import type { ExpenseTarget } from "@/lib/budget/types";

// The budget a spend draft of PO goes to (docs/ASSISTANT.md § 3 bis), shared
// by its form and by « Enregistrer tout ».

const targetInput = z.object({
  kind: z.enum(["project", "artist", "cost_center", "off_budget"]),
  id: z.string().nullable(),
  label: z.string().max(200),
  byFinance: z.boolean(),
});

/**
 * The budget a draft names, among those the reader may write: by its id, or,
 * for one proposed in the same answer (no id) and saved since, by its name
 * (exact, ignoring case and accents: never a near name, it is money).
 * Null: not found. Off budget is a target of its own, the database decides
 * who writes it.
 */
export async function resolveTarget(
  input: SpendTargetDraft,
): Promise<{ organizationId: string | null; target: ExpenseTarget | null }> {
  const draft = targetInput.safeParse(input);
  const { organizationId, targets } = await loadExpenseTargets();
  if (!draft.success) return { organizationId, target: null };
  const { kind, id, label, byFinance } = draft.data;
  if (kind === "off_budget")
    return { organizationId, target: { kind, id: "", label } };
  if (id) {
    if (!z.uuid().safeParse(id).success)
      return { organizationId, target: null };
    const found = targets.find((x) => x.kind === kind && x.id === id);
    // Not in the reader's list: the database still decides on saving.
    return { organizationId, target: found ?? { kind, id, label, byFinance } };
  }
  const named = targets.filter(
    (x) => x.kind === kind && foldName(x.label) === foldName(label),
  );
  return { organizationId, target: named.length === 1 ? named[0] : null };
}
