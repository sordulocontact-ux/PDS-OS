"use client";

import { FormMessage } from "@/components/auth/form-message";
import { Loading } from "@/components/assistant/draft-forms";
import type { FormProps } from "@/components/assistant/record-draft-forms";
import { BudgetLineForm } from "@/components/budget/budget-line-form";
import { CostCenterForm } from "@/components/finance/budget-forms";
import { BudgetImportForm } from "@/components/finance/budget-import-form";
import { Button } from "@/components/ui/button";
import { budgetLink, budgetsLink } from "@/lib/assistant/draft-batch";
import {
  loadCostCenterTemplates,
  loadImportTarget,
  loadSpendForm,
} from "@/lib/assistant/draft-record-actions";
import {
  spendTargetOf,
  type BudgetLineDraft,
  type CostCenterDraft,
  type SpendImportDraft,
} from "@/lib/assistant/draft-records";
import { assistantFinanceDrafts } from "@/lib/i18n/fr/assistant-finance-drafts";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { assistantFinanceDrafts, dialogs };

// The finance drafts of PO (lib/assistant/draft-records.ts): a spend of any
// budget, a new budget, several spends to import. The real forms, pre-filled;
// the person saves with their own session.

/** The budget of a draft is not found: said instead of the form. */
function BudgetMissing({
  name,
  onCancel,
}: {
  name: string;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <FormMessage kind="error">
        {fr.assistantFinanceDrafts.budgetMissing(name)}
      </FormMessage>
      <div>
        <Button type="button" variant="outline" size="lg" onClick={onCancel}>
          {fr.dialogs.close}
        </Button>
      </div>
    </div>
  );
}

// The spend form of the draft's budget: a project (its levers), an artist,
// an « autre budget » (found by its name when proposed in the same answer),
// or off budget; written as the Finance when the draft says so.
export function BudgetLineDraftForm({
  draft,
  onSaved,
  onCancel,
}: FormProps<BudgetLineDraft>) {
  const wanted = spendTargetOf(draft);
  return (
    <Loading load={() => loadSpendForm(wanted)}>
      {({ organizationId, target, levers }) =>
        target ? (
          <BudgetLineForm
            target={{ kind: target.kind, id: target.id }}
            line={null}
            initial={draft.values}
            levers={levers}
            organizationId={organizationId}
            asFinance={target.byFinance ?? wanted.byFinance}
            onCancel={onCancel}
            onDone={() => onSaved(budgetLink(target, target.label))}
          />
        ) : (
          <BudgetMissing name={wanted.label} onCancel={onCancel} />
        )
      }
    </Loading>
  );
}

// The new « autre budget » form, pre-filled with its name and envelope.
export function CostCenterDraftForm({
  draft,
  onSaved,
  onCancel,
}: FormProps<CostCenterDraft>) {
  return (
    <Loading load={loadCostCenterTemplates}>
      {(templates) => (
        <CostCenterForm
          templates={templates}
          initial={draft.values}
          onCancel={onCancel}
          onDone={() => onSaved(budgetsLink())}
        />
      )}
    </Loading>
  );
}

// « Importer des lignes » on the draft's budget, its table already filled.
export function SpendImportDraftForm({
  draft,
  onSaved,
  onCancel,
}: FormProps<SpendImportDraft>) {
  return (
    <Loading load={() => loadImportTarget(draft.target)}>
      {(target) =>
        target ? (
          <BudgetImportForm
            kind={target.kind}
            id={target.id}
            initialText={draft.text}
            onCancel={onCancel}
            onDone={() => onSaved(budgetLink(target, target.label))}
          />
        ) : (
          <BudgetMissing name={draft.target.label} onCancel={onCancel} />
        )
      }
    </Loading>
  );
}
