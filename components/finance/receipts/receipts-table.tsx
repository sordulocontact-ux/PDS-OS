"use client";

import { proofTitle } from "@/components/finance/receipts/receipt-card";
import { ReceiptAction } from "@/components/finance/receipts/receipt-action";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableLink,
  DataTableMedia,
  DataTableRow,
  EMPTY_CELL,
} from "@/components/ui/data-table";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { StatusBadge } from "@/components/ui/status-badge";
import type { ProofRow } from "@/lib/finance/proof-view";
import { financeReceipts } from "@/lib/i18n/fr/finance-receipts";
import { proofStateTone } from "@/lib/ui/state-tones";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";
import { cn } from "@/lib/utils";

const t = financeReceipts;

/** Why the spend is proposed, or who attached it. */
function spendNote(row: ProofRow) {
  const spend = row.attached ?? row.matches[0]?.spend;
  if (!spend) return null;
  const why = row.attached
    ? row.proof.attachedBy && t.attachedBy(row.proof.attachedBy)
    : row.matches[0].reasons.map((r) => t.reasons[r]).join(" · ");
  return [spend.envelope, why].filter(Boolean).join(" · ");
}

/**
 * The proofs as a list, without their look (proto, « Liste »), laid out as
 * Rapprochement's (Sacha 30/11/2026, one fact per column): received on,
 * supplier, amount, the spend proposed or attached (its budget and why in
 * the ⓘ, the gesture beside it), the state alone. Who sent it and how stay
 * in its sheet. A row opens its sheet.
 */
export function ReceiptsTable({
  rows,
  canManage,
  onOpen,
}: {
  rows: ProofRow[];
  canManage: boolean;
  onOpen: (index: number) => void;
}) {
  const c = t.columns;
  return (
    <DataTable framed>
      <DataTableHeader>
        <DataTableHead icon="date" hideBelow="sm" className="w-32">
          {c.received}
        </DataTableHead>
        <DataTableHead icon="contact" fill>
          {c.vendor}
        </DataTableHead>
        <DataTableHead icon="amount" align="end" className="w-32">
          {c.amount}
        </DataTableHead>
        <DataTableHead icon="item" fill hideBelow="md">
          {c.spend}
        </DataTableHead>
        <DataTableHead icon="status" className="w-44">
          {c.state}
        </DataTableHead>
      </DataTableHeader>
      <DataTableBody>
        {rows.map((row, index) => {
          const { proof } = row;
          const spend = row.attached ?? row.matches[0]?.spend;
          const note = spendNote(row);
          return (
            <DataTableRow key={proof.id}>
              <DataTableCell hideBelow="sm" className="w-32 tabular-nums">
                {formatDay(proof.receivedAt.slice(0, 10), { weekday: false })}
              </DataTableCell>
              <DataTableCell fill className="max-w-0">
                <DataTableMedia
                  title={
                    <DataTableLink href={null} onOpen={() => onOpen(index)}>
                      {proofTitle(row)}
                    </DataTableLink>
                  }
                />
              </DataTableCell>
              <DataTableCell align="end" className="w-32 tabular-nums">
                {proof.values.amountCents !== null
                  ? formatAmount(proof.values.amountCents, { ht: false })
                  : EMPTY_CELL}
              </DataTableCell>
              <DataTableCell fill hideBelow="md" className="max-w-0">
                {spend || (canManage && row.state === "toCheck") ? (
                  <span className="flex min-w-0 items-center gap-1">
                    {spend && <span className="truncate">{spend.label}</span>}
                    {note && <FactSourceHint label={note} />}
                    {canManage && (
                      <span className="ml-2 shrink-0">
                        <ReceiptAction
                          row={row}
                          onCheck={() => onOpen(index)}
                        />
                      </span>
                    )}
                  </span>
                ) : (
                  EMPTY_CELL
                )}
              </DataTableCell>
              <DataTableCell className="w-44">
                <span className="flex items-center gap-2">
                  <StatusBadge
                    tone={proofStateTone[row.state]}
                    // On a phone the gesture alone, which says the state.
                    className={cn(
                      canManage &&
                        (row.state === "toCheck" ||
                          (row.state === "proposed" && row.matches[0])) &&
                        "max-sm:hidden",
                    )}
                  >
                    {t.states[row.state]}
                  </StatusBadge>
                  {/* Under md the Dépense column is hidden: the gesture
                      stays on the line, beside the state. */}
                  {canManage && (
                    <span className="md:hidden">
                      <ReceiptAction row={row} onCheck={() => onOpen(index)} />
                    </span>
                  )}
                </span>
              </DataTableCell>
            </DataTableRow>
          );
        })}
      </DataTableBody>
    </DataTable>
  );
}
