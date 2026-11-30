"use client";

import { IconPenWriting2, IconXmark } from "nucleo-sharp-essential";
import { useState } from "react";

import { RecurringDialog } from "@/components/finance/recurring/recurring-dialog";
import { RecurringSheet } from "@/components/finance/recurring/recurring-sheet";
import { StopRecurringDialog } from "@/components/finance/recurring/stop-recurring-dialog";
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
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { SideSheet } from "@/components/ui/side-sheet";
import { StatusBadge } from "@/components/ui/status-badge";
import { TableSortProvider } from "@/components/ui/table-sort";
import { useSheetRow } from "@/components/ui/use-sheet-row";
import { budgetLineTtcCents } from "@/lib/budget/types";
import { nextOccurrence, type RecurringCharge } from "@/lib/finance/recurring";
import type { FinanceTarget } from "@/lib/finance/treasury-queries";
import { budget } from "@/lib/i18n/fr/budget";
import { financeRecurring } from "@/lib/i18n/fr/finance-recurring";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

const fr = { budget, financeRecurring };
const t = financeRecurring;
const amount = (cents: number) => formatAmount(cents, { ht: false });
const day = (value: string) => formatDay(value, { weekday: false });

/**
 * The recurring charges of Finance, one row each: what, how much, how often,
 * when it comes next, on which budget. A row opens its side sheet (also from
 * `?charge=<id>`, the Planning's link); the Finance changes or stops it.
 */
export function RecurringTable({
  charges,
  targets,
  canManage,
  today,
}: {
  charges: RecurringCharge[];
  targets: FinanceTarget[];
  canManage: boolean;
  today: string;
}) {
  const [sheet, setSheet] = useSheetRow(
    charges.map((c) => c.id),
    "charge",
  );
  const [open, setOpen] = useState<{
    kind: "edit" | "stop";
    charge: RecurringCharge;
  } | null>(null);
  const name = new Map(targets.map((x) => [x.id, x.name]));
  const envelopeOf = (charge: RecurringCharge) =>
    charge.target.kind === "off_budget"
      ? fr.budget.form.offBudget
      : (name.get(charge.target.id) ?? EMPTY_CELL);

  function actionsOf(charge: RecurringCharge): RowAction[] {
    if (!canManage) return [];
    return [
      {
        key: "edit",
        label: t.edit,
        icon: IconPenWriting2,
        onSelect: () => setOpen({ kind: "edit", charge }),
      },
      ...(nextOccurrence(charge, today)
        ? [
            {
              key: "stop",
              label: t.stop,
              icon: IconXmark,
              onSelect: () => setOpen({ kind: "stop", charge }),
            },
          ]
        : []),
    ];
  }

  return (
    <TableSortProvider>
      <DataTable framed>
        <DataTableHeader>
          <DataTableHead icon="item" fill>
            {t.columns.label}
          </DataTableHead>
          <DataTableHead icon="item" hideBelow="lg">
            {t.columns.envelope}
          </DataTableHead>
          <DataTableHead icon="status" hideBelow="md">
            {t.columns.frequency}
          </DataTableHead>
          <DataTableHead icon="date" hideBelow="sm">
            {t.columns.next}
          </DataTableHead>
          <DataTableHead icon="amount" align="end" className="w-28 sm:w-48">
            {t.columns.amount}
          </DataTableHead>
          {canManage && <DataTableActionsHead label={t.columns.actions} />}
        </DataTableHeader>
        <DataTableBody>
          {charges.map((charge, index) => {
            const actions = actionsOf(charge);
            const next = nextOccurrence(charge, today);
            return (
              <DataTableRow key={charge.id}>
                <DataTableCell fill>
                  <DataTableMedia
                    title={
                      <DataTableLink href={null} onOpen={() => setSheet(index)}>
                        {charge.label}
                      </DataTableLink>
                    }
                    subtitle={
                      [
                        charge.supplier,
                        !next && charge.endsOn && t.ended(day(charge.endsOn)),
                        next && charge.endsOn && t.until(day(charge.endsOn)),
                      ]
                        .filter(Boolean)
                        .join(" · ") || null
                    }
                  />
                </DataTableCell>
                <DataTableCell hideBelow="lg">
                  <span className="block truncate">{envelopeOf(charge)}</span>
                </DataTableCell>
                <DataTableCell hideBelow="md">
                  <span className="flex flex-wrap items-center gap-2">
                    {t.frequencies[charge.frequency]}
                    {charge.autopaid && (
                      <StatusBadge tone="neutral">{t.autopaid}</StatusBadge>
                    )}
                  </span>
                </DataTableCell>
                <DataTableCell hideBelow="sm" className="tabular-nums">
                  {next ? day(next) : EMPTY_CELL}
                </DataTableCell>
                <DataTableCell align="end" className="tabular-nums">
                  <span className="grid justify-items-end">
                    <span>
                      {amount(budgetLineTtcCents(charge.cents, charge.vatBp))}
                    </span>
                    {charge.vatBp !== null && (
                      <span className="text-caption text-[color:var(--text-secondary)]">
                        {t.amountHt(amount(charge.cents))}
                      </span>
                    )}
                  </span>
                </DataTableCell>
                {canManage && (
                  <DataTableActionsCell>
                    {actions.length > 0 && (
                      <RowActions
                        label={t.rowActions(charge.label)}
                        reveal
                        actions={actions}
                      />
                    )}
                  </DataTableActionsCell>
                )}
              </DataTableRow>
            );
          })}
        </DataTableBody>
      </DataTable>
      {sheet !== null && charges[sheet] && (
        <SideSheet
          open
          onClose={() => setSheet(null)}
          title={charges[sheet].label}
          index={sheet}
          total={charges.length}
          onMove={setSheet}
        >
          <RecurringSheet
            charge={charges[sheet]}
            envelope={envelopeOf(charges[sheet])}
            today={today}
            actions={actionsOf(charges[sheet])}
          />
        </SideSheet>
      )}
      {open?.kind === "edit" && (
        <RecurringDialog
          open
          onOpenChange={(next) => !next && setOpen(null)}
          charge={open.charge}
          budgets={targets
            .filter((x) => x.kind === "cost_center" && !x.archived)
            .map((x) => ({ id: x.id, name: x.name }))}
        />
      )}
      {open?.kind === "stop" && (
        <StopRecurringDialog
          charge={open.charge}
          onClose={() => setOpen(null)}
        />
      )}
    </TableSortProvider>
  );
}
