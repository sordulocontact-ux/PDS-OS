"use client";

import {
  RecurringForm,
  type RecurringInitial,
} from "@/components/finance/recurring/recurring-form";
import { FormDialog } from "@/components/ui/form-dialog";
import type { RecurringCharge } from "@/lib/finance/recurring";
import type { FinanceTarget } from "@/lib/finance/treasury-queries";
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
  targets,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  charge: RecurringCharge | null;
  initial?: RecurringInitial;
  targets: FinanceTarget[];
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
        targets={targets}
        onDone={() => onOpenChange(false)}
      />
    </FormDialog>
  );
}
