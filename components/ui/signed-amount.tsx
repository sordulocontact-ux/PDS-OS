import { cn } from "@/lib/utils";
import { formatAmount } from "@/lib/utils/money";

/** An amount that comes in reads in green with its « + », one that goes
 * out with its « − »: the sign carries the meaning, the colour adds to it
 * (docs/STYLE-FINANCE-PARTOUT.md § 6.10). `sm`: inside a day of a
 * calendar; `cell`: a row of a list, as a table's cell (14 px). */
export function SignedAmount({
  event,
  size = "md",
}: {
  event: { direction: "in" | "out"; cents: number };
  size?: "sm" | "cell" | "md";
}) {
  return (
    <span
      className={cn(
        "font-medium whitespace-nowrap tabular-nums",
        size === "sm"
          ? "text-micro"
          : size === "cell"
            ? "text-body-sm"
            : "text-body-md",
        event.direction === "in" && "text-[color:var(--tone-success-fg)]",
      )}
    >
      {event.direction === "in" ? "+" : "−"}
      {formatAmount(event.cents, { ht: false })}
    </span>
  );
}
