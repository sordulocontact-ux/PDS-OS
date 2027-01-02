import { AddExpenseButton } from "@/components/budget/add-expense-button";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import type {
  ActionRelease,
  MarketingAction,
} from "@/lib/marketing/actions/types";
import { actionName, costOf } from "@/lib/marketing/actions/types";
import type { MarketingPlan } from "@/lib/marketing/plan/load";
import { formatAmount } from "@/lib/utils/money";

import { PlanBlock } from "./plan-block";

const t = marketingActions;

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex min-w-0 items-baseline justify-between gap-4 px-4 py-2.5">
    <span className="min-w-0 truncate">{label}</span>
    <span className="shrink-0 text-[color:var(--text-secondary)] tabular-nums">
      {value}
    </span>
  </div>
);

/** The Budget in one line (proto): the envelope and the one « reste »;
 * folded, the detail by release (a collective) or by action, the project's
 * other spends, and « Ajouter une dépense ». */
export function BudgetBlock({
  projectId,
  budget,
  actions,
  releases,
}: {
  projectId: string;
  budget: NonNullable<MarketingPlan["budget"]>;
  actions: MarketingAction[];
  releases: ActionRelease[];
}) {
  const live = actions.filter((a) => !a.cancelled);
  const several = releases.length > 1;
  const rows = several
    ? releases.map((r) => ({
        key: r.id ?? "project",
        label: r.name,
        cents: live
          .filter((a) => a.release.id === r.id)
          .reduce((sum, a) => sum + costOf(a), 0),
        quote: false,
      }))
    : live.map((a) => ({
        key: a.id,
        label: actionName(a),
        cents: costOf(a),
        quote: a.quoteCents !== null,
      }));
  const value =
    budget.envelopeCents === null
      ? t.page.noEnvelope
      : t.page.envelope(
          formatAmount(budget.envelopeCents),
          formatAmount(budget.restCents ?? 0),
        );
  return (
    <PlanBlock
      id="budget"
      title={t.page.budget}
      open={false}
      value={
        <span className="text-[color:var(--text-secondary)]">{value}</span>
      }
    >
      {rows
        .filter((r) => r.cents > 0)
        .map((r) => (
          <Row
            key={r.key}
            label={r.label}
            value={`${formatAmount(r.cents)}${r.quote ? `, ${t.page.quoteApproved}` : ""}`}
          />
        ))}
      {budget.othersCents > 0 && (
        <Row label={t.page.others} value={formatAmount(budget.othersCents)} />
      )}
      {budget.canAdd && (
        <div className="px-4 py-3">
          <AddExpenseButton projectId={projectId} />
        </div>
      )}
    </PlanBlock>
  );
}
