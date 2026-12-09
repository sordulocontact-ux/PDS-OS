"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { SearchSelectRow } from "@/components/finance/search-select-row";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import { fileOffBudgetSpend } from "@/lib/finance/budget-actions";
import type { FinanceTarget } from "@/lib/finance/treasury-queries";
import { financeSpends } from "@/lib/i18n/fr/finance-spends";

const t = financeSpends.fileForm;

/** « Ranger dans un budget »: an off-budget spend goes into one of the open
 * other budgets (the one form of the spend's sheet and of its row's « ⋯ »). */
export function FileOffBudgetForm({
  lineId,
  targets,
  onDone,
}: {
  lineId: string;
  targets: FinanceTarget[];
  onDone: () => void;
}) {
  const submit = useWriteSubmit(onDone, "");
  const [budgetId, setBudgetId] = useState("");
  const [tried, setTried] = useState(false);
  const open = targets.filter((x) => x.kind === "cost_center" && !x.archived);
  const error = budgetId ? undefined : t.errors.budget;

  if (open.length === 0)
    return (
      <div className="flex flex-col gap-4">
        <p>{t.none}</p>
        <ViewLink
          href={routes.financeBudgets}
          className="underline underline-offset-4"
        >
          {t.create}
        </ViewLink>
      </div>
    );

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (error) return;
        submit.run(() =>
          fileOffBudgetSpend({ lineId, costCenterId: budgetId }),
        );
      }}
    >
      <FormRows>
        <SearchSelectRow
          id="file-off-budget"
          label={t.budget}
          required
          options={Object.fromEntries(open.map((x) => [x.id, x.name]))}
          value={budgetId}
          onChange={setBudgetId}
          error={tried ? error : undefined}
          placeholder={t.pick}
          searchPlaceholder={t.search}
          emptyLabel={t.empty}
        />
      </FormRows>
      {submit.error && <FormMessage kind="error">{submit.error}</FormMessage>}
      <DialogFormActions
        pending={submit.pending}
        submitLabel={t.save}
        pendingLabel={t.saving}
        onCancel={onDone}
      />
    </form>
  );
}
