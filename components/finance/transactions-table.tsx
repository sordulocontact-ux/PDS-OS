"use client";

import {
  IconArrowDottedRotateAnticlockwise,
  IconPlus,
  IconLink,
  IconPaperclip,
} from "nucleo-sharp-essential";
import { useState } from "react";

import { IconBan, IconUpload } from "@/components/icons";
import {
  BankImportForm,
  IgnoreForm,
  ManualTransactionForm,
  MatchForm,
} from "@/components/finance/reconcile-forms";
import { SideSheet } from "@/components/ui/side-sheet";
import { SignedAmount } from "@/components/ui/signed-amount";
import { TransactionProposal } from "@/components/finance/transaction-proposal";
import {
  TransactionSheet,
  txTitle,
} from "@/components/finance/transaction-sheet";
import { TableSortProvider } from "@/components/ui/table-sort";
import { useSheetRow } from "@/components/ui/use-sheet-row";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DataTable,
  DataTableActionsCell,
  DataTableActionsHead,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableLink,
  DataTableMedia,
  DataTableRow,
  EMPTY_CELL,
} from "@/components/ui/data-table";
import { DialogButton } from "@/components/ui/dialog-button";
import { FormDialog } from "@/components/ui/form-dialog";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "@/components/ui/toast";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import {
  suggestionsFor,
  txLeft,
  txState,
  type BankTransaction,
  type Candidate,
  type Suggestion,
  type TxState,
  type TransactionMatch,
} from "@/lib/finance/reconcile";
import {
  matchTransaction,
  setTransactionIgnored,
  unmatch,
} from "@/lib/finance/reconcile-actions";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { reconcile } from "@/lib/i18n/fr/reconcile";
import { formatShortDay } from "@/lib/utils/day";
import { amountInput, formatAmount } from "@/lib/utils/money";

const fr = { dialogs, reconcile };

const amount = (cents: number) => formatAmount(cents, { ht: false });

/** « Importer un relevé », « Ajouter une transaction ». */
export function ReconcileButtons() {
  const t = fr.reconcile;
  return (
    <div className="flex flex-wrap gap-2">
      <DialogButton
        label={t.add}
        icon={IconPlus}
        iconOnly
        title={t.manualForm.title}
        description={t.manualForm.description}
      >
        {(close) => <ManualTransactionForm onDone={close} />}
      </DialogButton>
      <DialogButton
        label={t.import}
        icon={IconUpload}
        iconOnly
        variant="default"
        title={t.importForm.title}
        description={t.importForm.description}
      >
        {(close) => <BankImportForm onDone={close} />}
      </DialogButton>
    </div>
  );
}

type Open =
  | { kind: "match"; tx: BankTransaction; preset: Candidate | null }
  | { kind: "ignore"; tx: BankTransaction }
  | { kind: "undo"; match: TransactionMatch }
  | null;

/**
 * The bank's transactions, one row each: who and when, what PDS OS
 * proposes it settles (the same amount, a near day, the same party, the
 * invoice's reference) or what it settles already, its signed amount. « Valider »
 * accepts the proposal; nothing is ever matched without a person.
 */
export function TransactionsTable({
  transactions,
  candidates,
  doubles,
  proofLines,
  canManage,
}: {
  transactions: BankTransaction[];
  candidates: Candidate[];
  doubles: string[];
  // Ids of the spends whose proof is attached (their paperclip).
  proofLines: string[];
  canManage: boolean;
}) {
  const t = fr.reconcile;
  const withProof = new Set(proofLines);
  const labelOf = (state: TxState, double: boolean, best?: Suggestion) =>
    state === "ignored"
      ? t.states.ignored
      : state === "matched"
        ? t.states.matched
        : double
          ? t.states.double
          : state === "partial"
            ? t.states.partial
            : best
              ? t.states.proposal
              : t.states.open;
  const toneOf = (
    state: TxState,
    double: boolean,
    best?: Suggestion,
  ): "neutral" | "info" | "warning" | "success" =>
    state === "matched"
      ? "success"
      : state === "ignored"
        ? "neutral"
        : double
          ? "warning"
          : state === "partial" || best
            ? "info"
            : "neutral";
  const c = t.columns;
  const [open, setOpen] = useState<Open>(null);
  // The row open in the side sheet (lot 3, docs/FINANCE-V2.md).
  const [sheet, setSheet] = useSheetRow(transactions.map((row) => row.id));
  const close = () => setOpen(null);
  const undo = useWriteSubmit(close, t.done.unmatched);
  const double = new Set(doubles);

  async function accept(tx: BankTransaction, candidate: Candidate) {
    const result = await matchTransaction({
      transactionId: tx.id,
      kind: candidate.kind,
      targetId: candidate.id,
      amount: amountInput(Math.min(txLeft(tx), candidate.leftCents)),
    });
    if (result.ok) toast.success(result.done ?? t.done.matched);
    else toast.error(result.error);
  }

  function actionsOf(tx: BankTransaction): RowAction[] {
    const state = txState(tx);
    if (state === "ignored")
      return [
        {
          key: "restore",
          label: t.restore,
          icon: IconArrowDottedRotateAnticlockwise,
          onSelect: async () => {
            const result = await setTransactionIgnored({
              id: tx.id,
              reason: null,
            });
            if (result.ok) toast.success(result.done ?? t.done.restored);
            else toast.error(result.error);
          },
        },
      ];
    return [
      ...(state !== "matched"
        ? [
            {
              key: "match",
              label: t.choose,
              icon: IconLink,
              onSelect: () => setOpen({ kind: "match", tx, preset: null }),
            },
          ]
        : []),
      ...tx.matches.map((m) => ({
        key: `undo-${m.id}`,
        label: tx.matches.length > 1 ? `${t.undo} · ${m.label}` : t.undo,
        icon: IconArrowDottedRotateAnticlockwise,
        onSelect: () => setOpen({ kind: "undo", match: m }),
      })),
      ...(state === "open"
        ? [
            {
              key: "ignore",
              label: t.ignore,
              icon: IconBan,
              onSelect: () => setOpen({ kind: "ignore", tx }),
            },
          ]
        : []),
    ];
  }

  // One sort for the table and its sheet: ↑ ↓ follow the rows as sorted.
  return (
    <TableSortProvider>
      <DataTable framed>
        <DataTableHeader>
          <DataTableHead icon="date" hideBelow="sm" className="w-24">
            {c.date}
          </DataTableHead>
          <DataTableHead icon="item" fill>
            {c.party}
          </DataTableHead>
          <DataTableHead icon="kind" hideBelow="lg" className="w-32">
            {c.reference}
          </DataTableHead>
          <DataTableHead icon="amount" align="end" className="w-32">
            {c.amount}
          </DataTableHead>
          <DataTableHead icon="link" fill hideBelow="md">
            {c.match}
          </DataTableHead>
          <DataTableHead icon="attached" hideBelow="lg" className="w-32">
            {c.proof}
          </DataTableHead>
          <DataTableHead icon="status" hideBelow="sm" className="w-40">
            {c.status}
          </DataTableHead>
          {canManage && <DataTableActionsHead label={c.actions} />}
        </DataTableHeader>
        <DataTableBody>
          {transactions.map((tx, index) => {
            const state = txState(tx);
            const best =
              state === "open" || state === "partial"
                ? suggestionsFor(tx, candidates)[0]
                : undefined;
            const proof = tx.matches.some(
              (m) => m.kind === "spend" && withProof.has(m.targetId),
            );
            return (
              <DataTableRow key={tx.id}>
                <DataTableCell hideBelow="sm" className="w-24 tabular-nums">
                  {formatShortDay(tx.bookedOn, { bare: true })}
                </DataTableCell>
                <DataTableCell fill className="max-w-0">
                  <DataTableMedia
                    title={
                      <DataTableLink href={null} onOpen={() => setSheet(index)}>
                        {txTitle(tx)}
                      </DataTableLink>
                    }
                  />
                  {/* Narrow screen: the proposal under the transaction, whole. */}
                  {state !== "ignored" && (
                    <div className="mt-2 md:hidden">
                      <TransactionProposal
                        tx={tx}
                        candidates={candidates}
                        canManage={canManage}
                        full
                        onAccept={(candidate) => accept(tx, candidate)}
                      />
                    </div>
                  )}
                </DataTableCell>
                {/* One fact per column (Sacha 30/11/2026): the reference
                    apart, no grey line under the operation. */}
                <DataTableCell
                  hideBelow="lg"
                  className="w-32 text-[color:var(--text-secondary)]"
                >
                  <span className="truncate">{tx.reference ?? EMPTY_CELL}</span>
                </DataTableCell>
                <DataTableCell align="end" className="w-32">
                  <SignedAmount
                    event={{
                      direction: tx.cents > 0 ? "in" : "out",
                      cents: Math.abs(tx.cents),
                    }}
                  />
                </DataTableCell>
                <DataTableCell fill hideBelow="md" className="max-w-0">
                  <TransactionProposal
                    tx={tx}
                    candidates={candidates}
                    canManage={canManage}
                    onAccept={(candidate) => accept(tx, candidate)}
                  />
                </DataTableCell>
                <DataTableCell hideBelow="lg" className="w-32">
                  {proof ? (
                    <IconPaperclip
                      aria-label={t.proofAttached}
                      className="size-4 text-[color:var(--text-secondary)]"
                    />
                  ) : (
                    EMPTY_CELL
                  )}
                </DataTableCell>
                <DataTableCell hideBelow="sm" className="w-40">
                  <StatusBadge tone={toneOf(state, double.has(tx.id), best)}>
                    {labelOf(state, double.has(tx.id), best)}
                  </StatusBadge>
                </DataTableCell>

                {canManage && (
                  <DataTableActionsCell>
                    <RowActions
                      label={t.rowActions(txTitle(tx))}
                      reveal
                      actions={actionsOf(tx)}
                    />
                  </DataTableActionsCell>
                )}
              </DataTableRow>
            );
          })}
        </DataTableBody>
      </DataTable>
      {sheet !== null && transactions[sheet] && (
        <SideSheet
          open
          onClose={() => setSheet(null)}
          title={txTitle(transactions[sheet])}
          index={sheet}
          total={transactions.length}
          onMove={setSheet}
        >
          <TransactionSheet
            tx={transactions[sheet]}
            candidates={candidates}
            double={double.has(transactions[sheet].id)}
            canManage={canManage}
            actions={canManage ? actionsOf(transactions[sheet]) : []}
            onAccept={(candidate) => accept(transactions[sheet], candidate)}
          />
        </SideSheet>
      )}
      {open?.kind === "match" && (
        <FormDialog
          open
          onOpenChange={(next) => !next && close()}
          title={t.matchForm.title}
          description={t.matchForm.description(
            txTitle(open.tx),
            amount(txLeft(open.tx)),
          )}
          closeLabel={fr.dialogs.close}
        >
          <MatchForm
            tx={open.tx}
            candidates={candidates}
            preset={open.preset}
            onDone={close}
          />
        </FormDialog>
      )}
      {open?.kind === "ignore" && (
        <FormDialog
          open
          onOpenChange={(next) => !next && close()}
          title={t.ignoreForm.title}
          description={t.ignoreForm.description}
          closeLabel={fr.dialogs.close}
        >
          <IgnoreForm tx={open.tx} onDone={close} />
        </FormDialog>
      )}
      {open?.kind === "undo" && (
        <ConfirmDialog
          open
          onOpenChange={(next) => !next && close()}
          title={t.undoTitle}
          description={t.undoBody}
          cancelLabel={fr.dialogs.cancel}
          closeLabel={fr.dialogs.close}
          confirmLabel={t.undo}
          pendingLabel={t.undoing}
          pending={undo.pending}
          error={undo.error}
          onConfirm={() =>
            undo.run(() =>
              unmatch({ kind: open.match.kind, id: open.match.id }),
            )
          }
        />
      )}
    </TableSortProvider>
  );
}
