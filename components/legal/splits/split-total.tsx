import { IconCheck } from "nucleo-sharp-essential";

import { FieldError } from "@/components/auth/form-message";
import { SplitBar } from "@/components/legal/splits/split-bar";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { FULL, formatShare, totalUnits } from "@/lib/legal/splits/shares";
import { cn } from "@/lib/utils";

const fr = { legalSplits };

/**
 * The total under the list (proto « Proposé v3 », Sacha 17/12/2026; cut down
 * on 21/12/2026: « trop d'info, des infos mal placées »): one line —
 * « Total » on the left, on the right where it stands (« Complet »,
 * « Reste 30 % à répartir », « 5 % de trop ») then the figure, aligned with
 * the shares above — and the bar under it, one ink, what passes 100 % in
 * red. No « Créateurs · Éditeurs » line: each share is already on its line.
 * Computed by the code from the parts typed, in the list's order. `error`:
 * the total's miss, after a try only.
 */
export function SplitTotal({
  units,
  error,
}: {
  // Each line's part, in the list's order.
  units: number[];
  error?: string | null;
}) {
  const t = fr.legalSplits.editor;
  const total = totalUnits(units);
  const full = total === FULL;
  const over = total > FULL;
  return (
    <div className="flex flex-col gap-3 tabular-nums">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-4">
        <span className="font-semibold">{t.totalLabel}</span>
        <span className="flex items-baseline gap-3">
          <span
            aria-live="polite"
            className={cn(
              "inline-flex items-center gap-1.5 text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]",
              full && "text-[color:var(--tone-success-fg)]",
              (over || error) && "text-error",
            )}
          >
            {full && <IconCheck aria-hidden className="size-4" />}
            {full
              ? t.totalFull
              : over
                ? t.totalTooMuch(formatShare(total - FULL))
                : t.totalRest(formatShare(FULL - total))}
          </span>
          <span className="text-[length:var(--type-body-lg)] font-semibold">
            {formatShare(total)}
          </span>
        </span>
      </div>
      <SplitBar units={units} label={t.total(formatShare(total))} one />
      <FieldError id="split-total-error">{error ?? undefined}</FieldError>
    </div>
  );
}
