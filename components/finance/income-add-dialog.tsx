"use client";

import { IncomeDocumentDialog } from "@/components/finance/income-document-dialog";
import type { IncomeInitial } from "@/components/finance/income-form";
import type { FinanceTarget } from "@/lib/finance/treasury-queries";

/**
 * « Ajouter une entrée » in its modal, controlled: opened from
 * `IncomeAddButton`, or from anywhere else without that button (a day of the
 * Planning, Finance's ⌘K), as `QuickExpenseDialog`. It starts at the invoice
 * to drop (IncomeDocumentFlow); `initial` fills what the opener knows (the
 * day clicked).
 */
export function IncomeAddDialog({
  open,
  onOpenChange,
  targets,
  organizationId,
  ownerId,
  initial,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targets: FinanceTarget[];
  organizationId: string;
  // The person entering it: the owner of the new income by default.
  ownerId: string | null;
  initial?: IncomeInitial;
}) {
  return (
    <IncomeDocumentDialog
      open={open}
      onOpenChange={onOpenChange}
      initial={initial}
      targets={targets}
      organizationId={organizationId}
      ownerId={ownerId}
    />
  );
}
