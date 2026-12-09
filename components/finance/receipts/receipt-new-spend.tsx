"use client";

import { FormMessage } from "@/components/auth/form-message";
import { BudgetLineForm } from "@/components/budget/budget-line-form";
import { SpendDocumentSplit } from "@/components/budget/spend-document-split";
import { FormDialog } from "@/components/ui/form-dialog";
import { Loaded } from "@/components/ui/loaded";
import { toast } from "@/components/ui/toast";
import { loadExpenseTargets } from "@/lib/budget/target-actions";
import { centsToInput, type ExpenseTarget } from "@/lib/budget/types";
import { attachToCreatedSpend } from "@/lib/finance/proof-gestures";
import { VAT_RATES } from "@/lib/finance/money-in";
import { isPhoto, proofHtCents, type FinanceProof } from "@/lib/finance/proofs";
import { budget } from "@/lib/i18n/fr/budget";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { financeReceipts } from "@/lib/i18n/fr/finance-receipts";

const t = financeReceipts.create;

/** The VAT rate (basis points as text) of a proof whose VAT amount was read:
 * the rate of France's the amounts come to, else none (the form's 20 %). */
function vatRateOf(ht: number | null, vatCents: number | null) {
  if (ht === null || ht <= 0 || vatCents === null) return undefined;
  const bp = (vatCents / ht) * 10000;
  const rate = VAT_RATES.find((r) => Math.abs(r - bp) <= 50);
  return rate === undefined ? undefined : String(rate);
}

/**
 * « Créer la dépense » when no spend matches the proof: the one spend form
 * (BudgetLineForm), filled with what was read — the supplier as its label,
 * the amount HT (the spend's own unit) worked out by code from the TTC, the
 * day, paid for a ticket and invoiced for an invoice — and the file as its
 * proof. Saved on a cost center or « hors budget », the proof is then
 * attached to it; saved on a project or an artist, the new spend is
 * proposed first and attached with one click.
 */
export function ReceiptNewSpend({
  proof,
  open,
  onOpenChange,
}: {
  proof: FinanceProof;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const ht = proofHtCents(proof.values);
  const vat = vatRateOf(ht, proof.values.vatCents);
  // The stored document beside the form when its link could be made.
  const beside = Boolean(proof.url);
  const done = async () => {
    onOpenChange(false);
    const result = await attachToCreatedSpend(proof.id);
    if (!result.ok) toast.error(result.error);
  };
  const form = (targets: ExpenseTarget[]) => (
    <BudgetLineForm
      target={null}
      targets={targets}
      line={null}
      initial={{
        label: proof.values.vendor ?? "",
        amount: ht === null ? "" : centsToInput(ht),
        status: proof.kind === "invoice" ? "invoiced" : "paid",
        ...(vat ? { vat } : {}),
        ...(proof.values.issuedOn ? { spentOn: proof.values.issuedOn } : {}),
      }}
      storedProof={{ path: proof.path, name: proof.fileName }}
      documentAside={beside}
      onDone={done}
      onCancel={() => onOpenChange(false)}
    />
  );
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t.title}
      closeLabel={dialogs.close}
      size={beside ? "document" : "default"}
    >
      <Loaded
        load={loadExpenseTargets}
        loadingLabel={budget.form.loading}
        errorLabel={budget.loadError}
      >
        {(data) =>
          data.targets.length === 0 ? (
            <FormMessage kind="info">{budget.form.noTargets}</FormMessage>
          ) : beside ? (
            <SpendDocumentSplit
              url={proof.url}
              mime={isPhoto(proof) ? proof.mime : "application/pdf"}
              name={proof.fileName}
            >
              {form(data.targets)}
            </SpendDocumentSplit>
          ) : (
            form(data.targets)
          )
        }
      </Loaded>
    </FormDialog>
  );
}
