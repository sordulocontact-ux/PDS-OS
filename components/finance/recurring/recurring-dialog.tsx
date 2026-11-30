"use client";

import {
  RecurringForm,
  type RecurringBudget,
  type RecurringInitial,
} from "@/components/finance/recurring/recurring-form";
import { FormDialog } from "@/components/ui/form-dialog";
import type { RecurringCharge } from "@/lib/finance/recurring";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { financeRecurring } from "@/lib/i18n/fr/finance-recurring";

const fr = { dialogs, financeRecurring };

/** The recurring charge's form in its panel: new (`charge` null, `initial`
 * to start filled) or changed. */
export function RecurringDialog({
  open,
  onOpenChange,
  charge,
  initial,
  budgets,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  charge: RecurringCharge | null;
  initial?: RecurringInitial;
  budgets: RecurringBudget[];
}) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        charge
          ? fr.financeRecurring.form.editTitle
          : fr.financeRecurring.form.newTitle
      }
      closeLabel={fr.dialogs.close}
    >
      <RecurringForm
        charge={charge}
        initial={initial}
        budgets={budgets}
        onDone={() => onOpenChange(false)}
      />
    </FormDialog>
  );
}
