"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState } from "react";

import { BudgetLineForm } from "@/components/budget/budget-line-form";
import { Button } from "@/components/ui/button";
import { Loaded } from "@/components/ui/loaded";
import { FormDialog } from "@/components/ui/form-dialog";
import { loadExpenseForm } from "@/lib/budget/actions";
import { budget } from "@/lib/i18n/fr/budget";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { budget, dialogs };

/**
 * « Ajouter une dépense » in the Marketing's Budget (MKT-S1-15; no longer
 * in every head since the audit of 03/12/2026), for whoever writes its
 * budget: the same line as on the Budget page (same form, same table),
 * never a second record.
 */
export function AddExpenseButton({ projectId }: { projectId: string }) {
  const t = fr.budget;
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <IconPlus aria-hidden data-icon="inline-start" />
        {t.add}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.form.newTitle}
        closeLabel={fr.dialogs.close}
      >
        <Loaded
          load={() => loadExpenseForm(projectId)}
          loadingLabel={t.form.loading}
          errorLabel={t.loadError}
        >
          {(data) => (
            <BudgetLineForm
              target={{ kind: "project", id: projectId }}
              line={null}
              levers={data.levers}
              deliverables={data.deliverables}
              organizationId={data.organizationId}
              onDone={() => {
                setOpen(false);
              }}
            />
          )}
        </Loaded>
      </FormDialog>
    </>
  );
}
