"use client";

import { useCallback, useRef, useState } from "react";

import { BudgetLineForm } from "@/components/budget/budget-line-form";
import { RecurringForm } from "@/components/finance/recurring/recurring-form";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { SpendDraft, SpendKind } from "@/lib/budget/spend-draft";
import type { ExpenseTarget } from "@/lib/budget/types";
import { financeRecurring } from "@/lib/i18n/fr/finance-recurring";

const fr = { financeRecurring };

/**
 * The body of « Ajouter une dépense » (Sacha, 30/11/2026: one button, the
 * choice at the start): « Ponctuelle » is the spend's form, « Récurrente »
 * the charge's. The choice only shows to whoever may write a charge
 * (`canRecur`). What both share (label, amount, VAT, supplier, budget when
 * a charge can go there) is kept when the reader switches.
 */
export function QuickSpendForm({
  targets,
  organizationId,
  canRecur,
  initialKind = "once",
  preferredTargetKey,
  onDone,
}: {
  targets: ExpenseTarget[];
  organizationId: string | null;
  canRecur: boolean;
  initialKind?: SpendKind;
  preferredTargetKey?: string;
  onDone: () => void;
}) {
  const t = fr.financeRecurring;
  const [kind, setKind] = useState<SpendKind>(canRecur ? initialKind : "once");
  const [draft, setDraft] = useState<SpendDraft>();
  const typed = useRef<SpendDraft>(undefined);
  const onDraft = useCallback((next: SpendDraft) => {
    typed.current = next;
  }, []);

  return (
    <div className="flex flex-col gap-5">
      {canRecur && (
        <SegmentedControl<SpendKind>
          aria-label={t.kind.label}
          fill
          options={[
            { value: "once", label: t.kind.once },
            { value: "recurring", label: t.kind.recurring },
          ]}
          value={kind}
          onChange={(next) => {
            if (!next || next === kind) return;
            setDraft(typed.current);
            setKind(next);
          }}
        />
      )}
      {kind === "recurring" ? (
        <RecurringForm
          charge={null}
          draft={draft}
          onDraft={onDraft}
          budgets={targets
            .filter((x) => x.kind === "cost_center")
            .map((x) => ({ id: x.id, name: x.label }))}
          onDone={onDone}
        />
      ) : (
        <BudgetLineForm
          target={null}
          targets={targets}
          line={null}
          initial={{ status: "paid" }}
          draft={draft}
          onDraft={onDraft}
          organizationId={organizationId}
          preferredTargetKey={preferredTargetKey}
          onDone={onDone}
        />
      )}
    </div>
  );
}
