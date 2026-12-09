import { FULL } from "@/lib/legal/splits/shares";
import { cn } from "@/lib/utils";

// Neutral inks, alternated: a share is not a state (PRINCIPES 9).
const INKS = [
  "bg-[color:var(--text-primary)]",
  "bg-[color:var(--text-tertiary)]",
  "bg-[color:var(--text-secondary)]",
];

/**
 * A split as one bar of 100 % (audit du Juridique du 04/12/2026, lot 4):
 * one segment per line, in the cards' order; what is still missing to
 * 100 % stays empty. Read only, its numbers in the cards and the total.
 */
export function SplitBar({
  units,
  label,
}: {
  units: number[];
  // Its accessible words (« Total 100 % »).
  label: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--control-bg-soft)]"
    >
      {units.map((u, i) =>
        u > 0 ? (
          <span
            key={i}
            className={cn(
              "h-full border-r-2 border-[color:var(--surface-page)] last:border-r-0",
              INKS[i % INKS.length],
            )}
            style={{ width: `${(Math.min(u, FULL) / FULL) * 100}%` }}
          />
        ) : null,
      )}
    </div>
  );
}
