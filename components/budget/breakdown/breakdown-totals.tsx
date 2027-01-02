import type { Breakdown } from "@/lib/budget/breakdown";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";
import { cn } from "@/lib/utils";
import { formatAmount } from "@/lib/utils/money";

const fr = { budgetBreakdown };

const amount = (cents: number) => formatAmount(cents, { ht: false });

/** The foot of Ibé's sheet: total, budget, what is left, what is paid. It
 * stays in sight while the lines are priced. */
export function BreakdownTotals({
  breakdown,
  budgetCents,
}: {
  breakdown: Breakdown;
  budgetCents: number | null;
}) {
  const t = fr.budgetBreakdown.totals;
  const rest = breakdown.restCents;
  const over = rest !== null && rest < 0;
  const cells = [
    { label: t.total, value: amount(breakdown.totalCents) },
    {
      label: t.budget,
      value: budgetCents === null ? t.noBudget : amount(budgetCents),
    },
    ...(rest === null
      ? []
      : [
          {
            label: over ? t.over : t.rest,
            value: amount(Math.abs(rest)),
            over,
          },
        ]),
    { label: t.paid, value: amount(breakdown.paidCents) },
  ];
  return (
    <dl
      aria-live="polite"
      className="sticky bottom-3 z-20 grid auto-cols-fr grid-cols-2 overflow-hidden rounded-xl border border-[color:var(--border-default)] bg-card shadow-sm sm:grid-flow-col sm:grid-cols-none"
    >
      {cells.map((cell) => (
        <div
          key={cell.label}
          className={cn(
            "min-w-0 px-4 py-2.5",
            "over" in cell &&
              cell.over &&
              "bg-[var(--tone-danger-bg)] text-[color:var(--tone-danger-fg)]",
          )}
        >
          <dt
            className={cn(
              "text-caption",
              !("over" in cell && cell.over) &&
                "text-[color:var(--text-secondary)]",
            )}
          >
            {cell.label}
          </dt>
          <dd className="text-body-lg font-medium whitespace-nowrap tabular-nums">
            {cell.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
