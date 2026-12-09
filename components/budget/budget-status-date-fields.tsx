"use client";

import { OptionSelect } from "@/components/framing/option-select";
import { FormRow, FormRowInput } from "@/components/ui/form-row";
import { isBudgetStatus, type BudgetStatus } from "@/lib/budget/types";
import { budget } from "@/lib/i18n/fr/budget";

const fr = { budget };

/** Where a spend stands and its day, a row each as in its sheet (BUD 1,
 * 30/11/2026). The state of a line that follows an invoice is the
 * invoice's. */
export function BudgetStatusDateFields({
  status,
  spentOn,
  spentOnError,
  statusLocked,
  onStatus,
  onSpentOn,
}: {
  status: BudgetStatus;
  spentOn: string;
  spentOnError?: string;
  statusLocked: boolean;
  onStatus: (status: BudgetStatus) => void;
  onSpentOn: (day: string) => void;
}) {
  const t = fr.budget.form;
  return (
    <>
      <FormRow label={t.status} htmlFor="budget-status" required>
        <OptionSelect
          id="budget-status"
          required
          fill
          label={t.status}
          options={fr.budget.statuses}
          disabled={statusLocked}
          value={status}
          onChange={(s) => isBudgetStatus(s) && onStatus(s)}
        />
      </FormRow>
      <FormRowInput
        id="spent-on"
        name="spent-on"
        type="date"
        label={t.spentOn}
        required
        value={spentOn}
        error={spentOnError}
        onChange={(e) => onSpentOn(e.target.value)}
      />
    </>
  );
}
