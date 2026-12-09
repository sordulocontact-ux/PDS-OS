"use client";

import { QuickExpenseDialog } from "@/components/budget/quick-expense-button";
import { IncomeAddDialog } from "@/components/finance/income-add-dialog";
import type { BudgetLineInitial } from "@/lib/budget/line-form";
import type { FinanceTarget } from "@/lib/finance/treasury-queries";

export type PlanningAdding = {
  kind: "income" | "spend";
  day: string;
  open: boolean;
};

/** Who writes Finance, what « Ajouter une entrée » needs. */
export type PlanningManage = {
  organizationId: string;
  ownerId: string | null;
};

/** A spend added on a day: paid that day up to today (as « Ajouter une
 * dépense » by default), else planned, due that day (spendDay). */
export const spendOn = (day: string, today: string): BudgetLineInitial =>
  day <= today
    ? { status: "paid", spentOn: day }
    : { status: "planned", spentOn: day, dueOn: day };

/**
 * The two forms a day of the Planning opens (Ibé, 30/11/2026: « cliquer
 * sur un jour pour ajouter »): the income's, awaited that day, and the
 * spend's, dated that day. The page reads itself again once saved.
 */
export function PlanningAdd({
  adding,
  today,
  manage,
  targets,
  onClose,
}: {
  adding: PlanningAdding | null;
  today: string;
  manage: PlanningManage;
  targets: FinanceTarget[];
  onClose: () => void;
}) {
  const close = (open: boolean) => !open && onClose();
  return (
    <>
      <IncomeAddDialog
        open={adding?.kind === "income" && adding.open}
        onOpenChange={close}
        targets={targets}
        organizationId={manage.organizationId}
        ownerId={manage.ownerId}
        initial={
          adding?.kind === "income" ? { expectedOn: adding.day } : undefined
        }
      />
      <QuickExpenseDialog
        open={adding?.kind === "spend" && adding.open}
        onOpenChange={close}
        initial={
          adding?.kind === "spend" ? spendOn(adding.day, today) : undefined
        }
      />
    </>
  );
}
