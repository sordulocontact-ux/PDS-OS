"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState } from "react";

import { QuickSpendForm } from "@/components/budget/quick-spend-form";
import { targetKey } from "@/components/budget/budget-target-field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { Loaded } from "@/components/ui/loaded";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { BudgetLineInitial } from "@/lib/budget/line-form";
import type { SpendKind } from "@/lib/budget/spend-draft";
import { loadExpenseTargets } from "@/lib/budget/target-actions";
import { budget } from "@/lib/i18n/fr/budget";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { budget, dialogs };

/**
 * « Ajouter une dépense » (BUD 4: « t'es dans le rush, tu ajoutes une
 * dépense après avoir commandé au grec »): the one form of a spend, its
 * project or artist chosen in it (the last ones first), already paid by
 * default. On the Dépenses pages; from every page, the shell's « + ».
 */
export function QuickExpenseButton({
  outline = false,
  iconOnly = false,
  initialKind,
}: {
  // Among other actions of the same weight (Finance's overview).
  outline?: boolean;
  // « + » alone at the end of a list's tools (Finance › Dépenses, as the
  // proto), its name said by the tooltip and to screen readers.
  iconOnly?: boolean;
  // The form opens on « Récurrente » (Finance › Dépenses › Récurrentes).
  initialKind?: SpendKind;
}) {
  const t = fr.budget;
  const [open, setOpen] = useState(false);
  return (
    <>
      {iconOnly ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                size="icon"
                aria-label={t.add}
                onClick={() => setOpen(true)}
              />
            }
          >
            <IconPlus aria-hidden />
          </TooltipTrigger>
          <TooltipContent side="bottom">{t.add}</TooltipContent>
        </Tooltip>
      ) : (
        <Button
          variant={outline ? "outline" : "default"}
          size="lg"
          onClick={() => setOpen(true)}
        >
          <IconPlus aria-hidden data-icon="inline-start" />
          {t.add}
        </Button>
      )}
      <QuickExpenseDialog
        open={open}
        onOpenChange={setOpen}
        initialKind={initialKind}
      />
    </>
  );
}

/** The quick spend's form in its modal, opened from a button, from
 * Finance's ⌘K (« Ajouter une dépense ») or from a day of the Planning
 * (`initial`: its date and state). */
export function QuickExpenseDialog({
  open,
  onOpenChange,
  preferredProjectId,
  initialKind,
  initial,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // The project the reader is on: its target comes first if they may aim
  // at it (the shell's « + »), changeable.
  preferredProjectId?: string;
  initialKind?: SpendKind;
  initial?: BudgetLineInitial;
}) {
  const t = fr.budget;
  // Wide once a document dropped first is read beside the form (« Facture à
  // gauche »), the usual width before.
  const [size, setSize] = useState<"default" | "document">("default");
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t.form.quickTitle}
      closeLabel={fr.dialogs.close}
      size={size}
    >
      <Loaded
        load={loadExpenseTargets}
        loadingLabel={t.form.loading}
        errorLabel={t.loadError}
      >
        {(data) =>
          data.targets.length === 0 ? (
            <FormMessage kind="info">{t.form.noTargets}</FormMessage>
          ) : (
            <QuickSpendForm
              targets={data.targets}
              canRecur={data.canRecur}
              initialKind={initialKind}
              initial={initial}
              onSize={setSize}
              organizationId={data.organizationId}
              preferredTargetKey={
                preferredProjectId &&
                data.targets.some(
                  (o) => o.kind === "project" && o.id === preferredProjectId,
                )
                  ? targetKey({ kind: "project", id: preferredProjectId })
                  : undefined
              }
              onDone={() => onOpenChange(false)}
            />
          )
        }
      </Loaded>
    </FormDialog>
  );
}
