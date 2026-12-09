import type { ReactNode } from "react";

import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import { results } from "@/lib/i18n/fr/results";
import { cn } from "@/lib/utils";

const fr = { results };

const t = fr.results;
const numbers = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

export type ResultRow = {
  key: string;
  label: string;
  // Small under the label: « Relevé le 19/01 », why it cannot be read.
  note?: ReactNode;
  // Null: no figure yet (the line says its objective only).
  got: number | null;
  goal: number | null;
  // Said after the objective (« sur 500 000 écoutes »).
  unit?: string | null;
  // « 12 000 € HT »; numbers « 312 400 » by default.
  format?: (n: number) => string;
  // A line that is never « reached » (the budget engaged): its gauge stays
  // neutral, its percentage said.
  plain?: boolean;
};

/**
 * Figures obtained against their objectives (Sacha, 07/12/2026, proto
 * resTable): a block, one line per objective — its label (« Relevé le … »
 * small under it), « 312 400 sur 500 000 » on the right in tabular figures,
 * a gauge, then the percentage. The gauge stays neutral until the objective
 * is reached; reached, it is green with « Atteint » written beside it, never
 * the colour alone. The source is said once, on the block's title. Before any
 * figure the block is « Objectifs » and shows the targets only. On a phone:
 * the label, then value and percentage, the gauge under them.
 */
export function ResultRows({
  rows,
  source,
  title,
}: {
  rows: ResultRow[];
  // « Brief de sortie › Objectifs »: in an ⓘ on the title.
  source?: string;
  // Instead of « Résultats » / « Objectifs ».
  title?: string;
}) {
  const measured = rows.some((r) => r.got !== null && !r.plain);
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex items-center gap-1 font-semibold">
        {title ?? (measured ? t.results : t.objectives)}
        {source && <FactSourceHint label={source} />}
      </h3>
      <div className="@container overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card">
        {rows.map((r) => (
          <ResultLine key={r.key} row={r} />
        ))}
      </div>
    </section>
  );
}

function ResultLine({ row: r }: { row: ResultRow }) {
  const f = r.format ?? ((n: number) => numbers.format(n));
  const label = (
    <span className="flex min-w-0 flex-col">
      <span className="break-words">{r.label}</span>
      {r.note && (
        <span className="text-[length:var(--type-micro)] leading-[var(--type-micro-lh)] text-[color:var(--text-tertiary)]">
          {r.note}
        </span>
      )}
    </span>
  );
  const line =
    "flex flex-col gap-2 border-t border-[color:var(--border-hairline)] px-4 py-3 first:border-t-0";
  if (r.got === null)
    return (
      <div className={cn(line, "@xl:grid @xl:grid-cols-[minmax(0,1fr)_auto] @xl:items-center @xl:gap-4")}>
        {label}
        {r.goal !== null && (
          <span className="whitespace-nowrap text-[color:var(--text-secondary)] tabular-nums @xl:text-right">
            {[f(r.goal), r.unit].filter(Boolean).join(" ")}
          </span>
        )}
      </div>
    );
  const pct = r.goal ? Math.round((r.got / r.goal) * 100) : null;
  const reached = !r.plain && pct !== null && pct >= 100;
  return (
    <div
      className={cn(
        line,
        "@xl:grid @xl:grid-cols-[minmax(0,1fr)_auto_10rem_5.5rem] @xl:items-center @xl:gap-4",
      )}
    >
      {label}
      <span className="flex items-baseline justify-between gap-3 @xl:contents">
        <span className="whitespace-nowrap tabular-nums @xl:order-2 @xl:text-right">
          <b className="font-semibold">{f(r.got)}</b>
          {r.goal !== null && (
            <span className="text-[color:var(--text-secondary)]">
              {" "}
              {t.of([f(r.goal), r.unit].filter(Boolean).join(" "))}
            </span>
          )}
        </span>
        <span className="flex justify-end @xl:order-4">
          {reached ? (
            <StatusBadge tone="success">{t.reached}</StatusBadge>
          ) : pct !== null ? (
            <span className="text-[color:var(--text-secondary)] tabular-nums">
              {t.percent(numbers.format(pct))}
            </span>
          ) : null}
        </span>
      </span>
      {pct !== null && (
        <span className="@xl:order-3">
          <ProgressBar
            value={Math.min(pct, 100)}
            max={100}
            label={t.gauge(numbers.format(pct))}
            tone={reached ? "success" : "muted"}
            size="sm"
          />
        </span>
      )}
    </div>
  );
}
