"use client";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { RecurringCharge } from "@/lib/finance/recurring";
import { stopRecurringCharge } from "@/lib/finance/recurring-actions";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { financeRecurring } from "@/lib/i18n/fr/finance-recurring";

const fr = { dialogs, financeRecurring };

/** « Arrêter »: asks once; the charge stays readable, its spends too. */
export function StopRecurringDialog({
  charge,
  onClose,
}: {
  charge: RecurringCharge;
  onClose: () => void;
}) {
  const t = fr.financeRecurring.stopDialog;
  const submit = useWriteSubmit(onClose, fr.financeRecurring.done.stopped);
  return (
    <ConfirmDialog
      open
      onOpenChange={(next) => !next && onClose()}
      title={t.title(charge.label)}
      description={t.body}
      cancelLabel={fr.dialogs.cancel}
      closeLabel={fr.dialogs.close}
      confirmLabel={t.confirm}
      pendingLabel={t.pending}
      pending={submit.pending}
      error={submit.error}
      destructive
      onConfirm={() => submit.run(() => stopRecurringCharge(charge.id))}
    />
  );
}
