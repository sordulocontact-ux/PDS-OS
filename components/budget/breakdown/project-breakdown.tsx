import {
  DirectionActions,
  OwnerActions,
} from "@/components/budget/breakdown/breakdown-bar";
import { NewCategoryButton } from "@/components/budget/breakdown/breakdown-new-category";
import {
  BreakdownStart,
  TemplateButton,
} from "@/components/budget/breakdown/breakdown-start";
import { BreakdownNotes } from "@/components/budget/breakdown/breakdown-status";
import { BreakdownTable } from "@/components/budget/breakdown/breakdown-table";
import { BreakdownTotals } from "@/components/budget/breakdown/breakdown-totals";
import {
  buildBreakdown,
  changesSince,
  type BreakdownReview,
} from "@/lib/budget/breakdown";
import type { BreakdownPart } from "@/lib/budget/breakdown-queries";
import type {
  BudgetDeliverable,
  BudgetLever,
  BudgetLine,
} from "@/lib/budget/types";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";

const fr = { budgetBreakdown };

type HeadProps = {
  projectId: string;
  budgetCents: number | null;
  parts: BreakdownPart[];
  lines: BudgetLine[];
  review: BreakdownReview;
  isOwner: boolean;
  // The direction, unless it sent the breakdown itself.
  canDecide: boolean;
};

/**
 * The gestures of the breakdown, on the right of the page's title (Sacha,
 * 01/01/2027: no empty band between the title and the table): « Ajouter une
 * catégorie » then « Envoyer à valider » for the owner, the decision for the
 * direction. Nothing before the budget is cut: its start says how.
 */
export function BreakdownActions({
  projectId,
  budgetCents,
  parts,
  lines,
  review,
  isOwner,
  canDecide,
}: HeadProps) {
  if (parts.length === 0 && lines.length === 0) return null;
  const { totalCents, restCents } = buildBreakdown(
    parts,
    lines,
    budgetCents,
    fr.budgetBreakdown.loose,
  );
  const submitted = review.status === "submitted";
  if (!isOwner)
    return canDecide && submitted ? (
      <DirectionActions projectId={projectId} seenCents={totalCents} />
    ) : null;
  return (
    <div className="flex flex-wrap items-start justify-end gap-2">
      {!submitted && (
        <>
          {parts.length === 0 && (
            <TemplateButton projectId={projectId} secondary />
          )}
          <NewCategoryButton projectId={projectId} size="lg" />
        </>
      )}
      <OwnerActions
        projectId={projectId}
        status={review.status}
        changed={changesSince(review.approved, lines).length > 0}
        overCents={Math.max(0, -(restCents ?? 0))}
      />
    </div>
  );
}

/**
 * « Découper le budget » (Ibé, 21/12/2026): the project's Budget as his
 * sheet. The owner writes it in place and sends it; the direction validates
 * it or asks for a change; then the same lines follow what is paid. Read
 * only in Finance › Budgets (without `isOwner`).
 */
export function ProjectBreakdown({
  projectId,
  budgetCents,
  parts,
  lines,
  review,
  levers,
  deliverables,
  organizationId,
  isOwner = false,
}: {
  projectId: string;
  budgetCents: number | null;
  parts: BreakdownPart[];
  lines: BudgetLine[];
  review: BreakdownReview;
  levers?: BudgetLever[];
  deliverables?: BudgetDeliverable[];
  organizationId?: string | null;
  isOwner?: boolean;
}) {
  const t = fr.budgetBreakdown;
  if (parts.length === 0 && lines.length === 0)
    return (
      <BreakdownStart
        projectId={projectId}
        budgetCents={budgetCents}
        canCut={isOwner}
      />
    );
  const breakdown = buildBreakdown(parts, lines, budgetCents, t.loose);
  const changes = changesSince(review.approved, lines);
  const submitted = review.status === "submitted";
  const rights = { cut: isOwner && !submitted, state: isOwner };
  return (
    <section className="flex min-w-0 flex-col gap-4">
      <BreakdownNotes review={review} changes={changes} />
      <BreakdownTable
        projectId={projectId}
        categories={breakdown.categories}
        rights={rights}
        levers={levers}
        deliverables={deliverables}
        organizationId={organizationId}
      />
      <BreakdownTotals breakdown={breakdown} budgetCents={budgetCents} />
    </section>
  );
}
