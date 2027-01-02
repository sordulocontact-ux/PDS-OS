"use client";

import { IconMoneyBillCoin } from "nucleo-sharp-essential";

import { FormMessage } from "@/components/auth/form-message";
import { NewCategoryButton } from "@/components/budget/breakdown/breakdown-new-category";
import { EmptyState } from "@/components/shell/empty-state";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { startFromTemplate } from "@/lib/budget/breakdown-actions";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";
import { formatAmount } from "@/lib/utils/money";

const fr = { budgetBreakdown };

/** « Partir du modèle »: the categories and lines of Ibé's sheet, to price. */
export function TemplateButton({
  projectId,
  secondary = false,
}: {
  projectId: string;
  // Beside « Ajouter une catégorie », under spends already there.
  secondary?: boolean;
}) {
  const { pending, error, run } = useWriteSubmit(undefined, "");
  return (
    <>
      <Button
        size="lg"
        variant={secondary ? "outline" : "default"}
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={() => run(() => startFromTemplate(projectId))}
      >
        {fr.budgetBreakdown.empty.template}
      </Button>
      {error && <FormMessage kind="error">{error}</FormMessage>}
    </>
  );
}

/** A budget not cut yet: what there is to cut, and two ways to begin. */
export function BreakdownStart({
  projectId,
  budgetCents,
  canCut,
}: {
  projectId: string;
  budgetCents: number | null;
  canCut: boolean;
}) {
  const t = fr.budgetBreakdown.empty;
  const title = !canCut
    ? t.readOnly
    : budgetCents === null
      ? t.titleNoBudget
      : t.title(formatAmount(budgetCents, { ht: false }));
  return (
    <EmptyState
      icon={IconMoneyBillCoin}
      title={title}
      action={
        canCut && (
          <div className="flex flex-wrap justify-center gap-2">
            <NewCategoryButton
              projectId={projectId}
              label={t.blank}
              size="lg"
            />
            <TemplateButton projectId={projectId} />
          </div>
        )
      }
    />
  );
}
