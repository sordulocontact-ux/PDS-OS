import { FULL } from "@/lib/legal/splits/shares";
import { cn } from "@/lib/utils";

// Neutral inks, alternated: a share is not a state (PRINCIPES 9).
const INKS = [
  "bg-[color:var(--text-primary)]",
  "bg-[color:var(--text-tertiary)]",
  "bg-[color:var(--text-secondary)]",
];

/** The pieces of the bar: each share, cut where it passes 100 %; what
 * passes is « over » (drawn in the danger tone). */
function piecesOf(units: number[]) {
  const pieces: Array<{ width: number; over: boolean; index: number }> = [];
  let sum = 0;
  units.forEach((u, index) => {
    if (u <= 0) return;
    const under = Math.max(0, Math.min(u, FULL - sum));
    if (under > 0) pieces.push({ width: under, over: false, index });
    if (u - under > 0) pieces.push({ width: u - under, over: true, index });
    sum += u;
  });
  return { pieces, scale: Math.max(FULL, sum) };
}

/**
 * A split as one bar of 100 % (audit du Juridique du 04/12/2026, lot 4):
 * one segment per line, in the list's order; what is still missing to
 * 100 % stays empty. Read only, its numbers on the lines and the total.
 * `one`: every segment in the selection ink, a thin gap between them, and
 * what passes 100 % in red (the editor's total, Sacha 17/12/2026: « nous
 * on a pas de couleur »); else the neutral inks alternate.
 */
export function SplitBar({
  units,
  label,
  one = false,
}: {
  units: number[];
  // Its accessible words (« Total 100 % »).
  label: string;
  one?: boolean;
}) {
  const { pieces, scale } = piecesOf(units);
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "flex w-full overflow-hidden rounded-full bg-[var(--control-bg-soft)]",
        one ? "h-2.5 gap-0.5" : "h-2",
      )}
    >
      {pieces.map((piece, i) => (
        <span
          key={i}
          className={cn(
            "h-full",
            one
              ? piece.over
                ? "bg-[var(--tone-danger-fg)]"
                : "bg-[var(--selection)]"
              : cn(
                  "border-r-2 border-[color:var(--surface-page)] last:border-r-0",
                  INKS[piece.index % INKS.length],
                ),
          )}
          style={{ width: `${(piece.width / scale) * 100}%` }}
        />
      ))}
    </div>
  );
}
