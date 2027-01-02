import { paymentStateOf } from "@/lib/budget/breakdown";
import type { BudgetStatus } from "@/lib/budget/types";
import { cn } from "@/lib/utils";

// Ibé's colours, on the amount as in his sheet: green paid, orange awaiting
// its payment, nothing while planned.
const TINT = {
  planned: "",
  pending: "bg-[var(--tone-warning-bg)] text-[color:var(--tone-warning-fg)]",
  paid: "bg-[var(--tone-success-bg)] text-[color:var(--tone-success-fg)]",
} as const;

/** The box of a line's amount, tinted by its state. */
export function BreakdownAmount({
  status,
  children,
}: {
  status: BudgetStatus;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-md text-right tabular-nums [&_input]:text-right",
        TINT[paymentStateOf(status)],
      )}
    >
      {children}
    </div>
  );
}
