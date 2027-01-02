"use client";

import { useEffect, useRef } from "react";

import { BreakdownCategoryRow } from "@/components/budget/breakdown/breakdown-category-row";
import {
  BreakdownLineRow,
  type BreakdownRights,
} from "@/components/budget/breakdown/breakdown-line-row";
import { BreakdownNewLine } from "@/components/budget/breakdown/breakdown-new-line";
import { useBudgetLineDialogs } from "@/components/budget/use-budget-line-dialogs";
import {
  DataTable,
  DataTableActionsHead,
  DataTableBody,
  DataTableHead,
  DataTableHeader,
} from "@/components/ui/data-table";
import type { BreakdownCategory } from "@/lib/budget/breakdown";
import type { BudgetDeliverable, BudgetLever } from "@/lib/budget/types";
import { budget } from "@/lib/i18n/fr/budget";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";

const fr = { budget, budgetBreakdown };

// Entrée, ↑ and ↓ move along a column, as in a spreadsheet.
function moveInColumn(event: React.KeyboardEvent<HTMLElement>) {
  const step = { Enter: 1, ArrowDown: 1, ArrowUp: -1 }[event.key];
  const from = event.target;
  if (!step || !(from instanceof HTMLInputElement)) return;
  const column = /^bd-(label|note|amount)-/.exec(from.id)?.[0];
  if (!column) return;
  const fields = [
    ...event.currentTarget.querySelectorAll<HTMLInputElement>(
      // Down the amounts, straight to the next category: an empty line has
      // no amount to fill.
      column === "bd-amount-"
        ? `input[id^="${column}"]:not([id*="-new-"])`
        : `input[id^="${column}"]`,
    ),
  ];
  event.preventDefault();
  fields[fields.indexOf(from) + step]?.focus();
}

/** The budget as Ibé's sheet: a band per category, a line per poste. */
export function BreakdownTable({
  projectId,
  categories,
  rights,
  levers = [],
  deliverables = [],
  organizationId,
}: {
  projectId: string;
  categories: BreakdownCategory[];
  rights: BreakdownRights;
  levers?: BudgetLever[];
  deliverables?: BudgetDeliverable[];
  organizationId?: string | null;
}) {
  const t = fr.budgetBreakdown.columns;
  const dialogs = useBudgetLineDialogs({
    target: { kind: "project", id: projectId },
    levers,
    deliverables,
    organizationId,
  });
  const named = categories.flatMap((c) =>
    c.id ? [{ id: c.id, name: c.name }] : [],
  );
  // A category just added is the last one, often below the screen: its empty
  // line comes into view, ready to be typed (once its window has closed and
  // given the focus back).
  const lastId = named.at(-1)?.id;
  const count = named.length;
  const before = useRef(count);
  useEffect(() => {
    const added = count === before.current + 1;
    before.current = count;
    if (!added || !rights.cut) return;
    const timer = setTimeout(() => {
      const field = document.getElementById(`bd-label-new-${lastId}`);
      field?.scrollIntoView({ block: "center" });
      field?.focus({ preventScroll: true });
    }, 350);
    return () => clearTimeout(timer);
  }, [count, lastId, rights.cut]);
  return (
    <div onKeyDown={moveInColumn}>
      <DataTable framed>
        <DataTableHeader>
          <DataTableHead icon="item" fill>
            {t.line}
          </DataTableHead>
          <DataTableHead icon="note" fill hideBelow="lg">
            {t.detail}
          </DataTableHead>
          <DataTableHead icon="status" hideBelow="sm" className="w-52">
            {t.state}
          </DataTableHead>
          <DataTableHead icon="amount" align="end" className="w-36">
            {t.amount}
          </DataTableHead>
          <DataTableActionsHead label={fr.budget.table.actions} />
        </DataTableHeader>
        <DataTableBody>
          {/* One flat list of rows: the sort reads the body's children. */}
          {categories.flatMap((category) => [
            <BreakdownCategoryRow
              key={`category-${category.id}`}
              projectId={projectId}
              category={category}
              canCut={rights.cut}
            />,
            ...category.lines.map((line) => (
              <BreakdownLineRow
                key={line.id}
                projectId={projectId}
                line={line}
                loose={category.id === null}
                categories={named}
                rights={rights}
                onOpen={dialogs.edit}
                onRemove={dialogs.remove}
              />
            )),
            ...(rights.cut && category.id
              ? [
                  <BreakdownNewLine
                    key={`new-${category.id}`}
                    projectId={projectId}
                    partId={category.id}
                    category={category.name}
                  />,
                ]
              : []),
          ])}
        </DataTableBody>
      </DataTable>
      {dialogs.dialogs}
    </div>
  );
}
