"use client";

import { useState } from "react";

import {
  IncomeDocumentFlow,
  type IncomeDocumentSize,
} from "@/components/finance/income-document-flow";
import type { IncomeInitial } from "@/components/finance/income-form";
import { FormDialog } from "@/components/ui/form-dialog";
import type { IncomeFormSource } from "@/lib/finance/treasury-actions";
import type { FinanceTarget } from "@/lib/finance/treasury-queries";
import { clientInvoices } from "@/lib/i18n/fr/client-invoices";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { treasury } from "@/lib/i18n/fr/treasury";

const fr = { clientInvoices, dialogs, treasury };

/**
 * The modal of the invoice-first flow (IncomeDocumentFlow): « Ajouter une
 * entrée » (`income` absent) or « Saisir la facture » of an expected income.
 * It is medium until a file is dropped, then as wide as a document read
 * beside its form; an invoice taken to an expected income retitles it.
 */
export function IncomeDocumentDialog({
  open,
  onOpenChange,
  income,
  initial,
  targets,
  organizationId,
  ownerId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  income?: IncomeFormSource;
  initial?: IncomeInitial;
  targets: FinanceTarget[];
  organizationId: string;
  ownerId: string | null;
}) {
  const [size, setSize] = useState<IncomeDocumentSize>("medium");
  const [matched, setMatched] = useState<IncomeFormSource | null>(null);
  const target = income ?? matched;
  const a = fr.clientInvoices.actions;
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={target ? a.addInvoice : fr.treasury.incomeForm.newTitle}
      description={
        target
          ? a.addInvoiceDescription(target.label)
          : fr.treasury.incomeForm.description || undefined
      }
      closeLabel={fr.dialogs.close}
      size={size}
    >
      <IncomeDocumentFlow
        income={income}
        initial={initial}
        targets={targets}
        organizationId={organizationId}
        ownerId={ownerId}
        onDone={() => onOpenChange(false)}
        onSize={setSize}
        onMatched={setMatched}
      />
    </FormDialog>
  );
}
