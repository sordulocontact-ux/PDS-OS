"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { BudgetLineForm } from "@/components/budget/budget-line-form";
import { SpendDocumentSplit } from "@/components/budget/spend-document-split";
import {
  isSpendDocument,
  readSpendDocument,
  SpendDocumentStart,
  spendDocumentTypeError,
  type SpendDocument,
} from "@/components/budget/spend-document-start";
import { RecurringForm } from "@/components/finance/recurring/recurring-form";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  initialFromReading,
  type BudgetLineInitial,
} from "@/lib/budget/line-form";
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
 *
 * « Facture à gauche » (02/12/2026): a one-off spend of whoever may have a
 * document read (the Finance, the same right as `canRecur`) starts on
 * « Déposez le justificatif », never required (« Saisir sans justificatif »
 * keeps the form as it was). Once dropped and read, the document is on the
 * left and the form, filled from it, on the right (`onSize`: the modal
 * widens); the file is the spend's proof.
 */
export function QuickSpendForm({
  targets,
  organizationId,
  canRecur,
  initialKind = "once",
  preferredTargetKey,
  initial,
  onSize,
  onDone,
}: {
  targets: ExpenseTarget[];
  organizationId: string | null;
  canRecur: boolean;
  initialKind?: SpendKind;
  preferredTargetKey?: string;
  // What the opener knows of the spend (the Planning's day: its date and
  // state), over « déjà payée » today.
  initial?: BudgetLineInitial;
  // The modal widens when a document is shown beside the form.
  onSize?: (size: "default" | "document") => void;
  onDone: () => void;
}) {
  const t = fr.financeRecurring;
  const [kind, setKind] = useState<SpendKind>(canRecur ? initialKind : "once");
  const [draft, setDraft] = useState<SpendDraft>();
  const typed = useRef<SpendDraft>(undefined);
  const onDraft = useCallback((next: SpendDraft) => {
    typed.current = next;
  }, []);
  // The document dropped first, and the form's key: a replacement starts the
  // form again, filled from the new file.
  const [doc, setDoc] = useState<SpendDocument | null>(null);
  const [skipped, setSkipped] = useState(false);
  const [round, setRound] = useState(0);
  const [replacing, setReplacing] = useState(false);
  const startsOnDocument = canRecur && kind === "once" && !skipped;

  useEffect(() => {
    onSize?.(doc ? "document" : "default");
    return () => onSize?.("default");
  }, [doc, onSize]);

  const onDropped = (next: SpendDocument) => {
    // What was typed in « Récurrente » gives way to what the file says.
    setDraft(undefined);
    setDoc(next);
  };
  const replace = async (file: File) => {
    if (!doc) return;
    if (!isSpendDocument(file)) {
      setDoc({ ...doc, error: spendDocumentTypeError });
      return;
    }
    setReplacing(true);
    const next = await readSpendDocument(file);
    // A reading that fails keeps what was typed.
    setDraft(next.reading ? undefined : typed.current);
    setDoc(next);
    setRound((n) => n + 1);
    setReplacing(false);
  };

  if (doc && kind === "once")
    return (
      <SpendDocumentSplit
        file={doc.file}
        error={doc.error}
        replacing={replacing}
        onReplace={(file) => void replace(file)}
      >
        <BudgetLineForm
          key={round}
          target={null}
          targets={targets}
          line={null}
          initial={initialFromReading(doc.reading, {
            status: "paid",
            ...initial,
          })}
          draft={draft}
          onDraft={onDraft}
          organizationId={organizationId}
          preferredTargetKey={preferredTargetKey}
          initialFile={doc.file}
          documentAside
          onDone={onDone}
        />
      </SpendDocumentSplit>
    );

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
      {startsOnDocument ? (
        <SpendDocumentStart
          onDropped={onDropped}
          onSkip={() => setSkipped(true)}
        />
      ) : kind === "recurring" ? (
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
          initial={{ status: "paid", ...initial }}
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
