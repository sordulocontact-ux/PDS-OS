import { planche } from "@/lib/i18n/fr/planche";
import { cn } from "@/lib/utils";

import type { BoardTiming } from "./model";

const t = planche;

// The three signs drawn small, as on the cards (board-card-marks.tsx).
const box =
  "relative inline-block h-2.5 rounded-[var(--radius-xs)] border border-[color:var(--border-default)]";

/** A sort drawn small: in the legend, and beside its name in a panel
 * (`small`: narrower, for three choices on one line). */
export function TimingSign({
  timing,
  small = false,
}: {
  timing: BoardTiming;
  small?: boolean;
}) {
  const w = small ? "w-2.5" : "w-3.5";
  if (timing === "deadline")
    return (
      <span aria-hidden className={cn(box, w, "rounded-r-none")}>
        <span className="absolute -top-1 -right-px -bottom-px w-0.5 rounded-t-full bg-[var(--text-secondary)]" />
      </span>
    );
  if (timing === "launch")
    return (
      <span aria-hidden className={cn(box, w, "ml-1 rounded-l-none")}>
        <span className="absolute top-1/2 -left-[4px] size-1.5 -translate-y-1/2 rounded-full bg-[var(--text-secondary)]" />
      </span>
    );
  return (
    <span
      aria-hidden
      className={cn(box, small ? "w-4" : "w-6", "bg-[var(--surface-soft)]")}
    />
  );
}

/**
 * Under the frieze, in one line (Sacha 11/12/2026: « une légende discrète
 * de trois signes »): what each shape of card says. Only on a board whose
 * cards have a sort (the rétroplanning, not the deadlines of the Cadrage).
 */
export function BoardLegend({ className }: { className?: string }) {
  const kinds: BoardTiming[] = ["deadline", "launch", "period"];
  return (
    <ul
      aria-label={t.legend}
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1 text-[length:var(--type-micro)] text-[color:var(--text-tertiary)]",
        className,
      )}
    >
      {kinds.map((k) => (
        <li key={k} className="flex items-center gap-1.5">
          <TimingSign timing={k} />
          {t.timing[k]}
        </li>
      ))}
    </ul>
  );
}
