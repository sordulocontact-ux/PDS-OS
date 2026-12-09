import { MetricCard, MetricCardLink } from "@/components/ui/metric-card";
import { SignedAmount } from "@/components/ui/signed-amount";
import { ViewLink } from "@/components/ui/view-link";
import { cn } from "@/lib/utils";
import { formatShortDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

export type OverviewRow = {
  key: string;
  label: string;
  day?: string | null;
  cents?: number | null;
  // A move in or out: its amount signed (green when it comes in).
  direction?: "in" | "out";
  // Where the row is acted on (an alert's page or sheet).
  href?: string | null;
};

/**
 * A short list of Finance's overview, as Sacha's Figma (30/11/2026): the
 * title and its link on top, a hairline, then a row each, edge to edge:
 * the name and the amount in 14 px as a table's cells, the day under the
 * name in 13 px (red for what to watch). « À surveiller », « Prochains mouvements »
 * and « Dépenses récurrentes » are this one card.
 */
export function OverviewList({
  title,
  href,
  linkLabel,
  rows,
  empty,
  alert = false,
}: {
  title: string;
  href: string;
  linkLabel: string;
  rows: OverviewRow[];
  empty: string;
  // What to watch: the days in red.
  alert?: boolean;
}) {
  return (
    <MetricCard
      list
      title={title}
      action={<MetricCardLink href={href}>{linkLabel}</MetricCardLink>}
    >
      {rows.length === 0 ? (
        <p className="text-caption text-[color:var(--text-secondary)]">
          {empty}
        </p>
      ) : (
        <ul className="-mx-5 -mt-2 -mb-3 flex flex-col">
          {rows.map((row) => (
            <li
              key={row.key}
              className="border-t border-[var(--border-default)]"
            >
              <Row row={row} alert={alert} />
            </li>
          ))}
        </ul>
      )}
    </MetricCard>
  );
}

function Row({ row, alert }: { row: OverviewRow; alert: boolean }) {
  const body = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="truncate text-[length:var(--type-body-sm)] leading-none text-[color:var(--text-primary)]">
          {row.label}
        </span>
        {row.day && (
          <span
            className={cn(
              "text-[length:var(--type-caption)] leading-none tabular-nums",
              alert
                ? "text-[color:var(--error)]"
                : "text-[color:var(--text-secondary)]",
            )}
          >
            {formatShortDay(row.day, { bare: true })}
          </span>
        )}
      </span>
      {row.cents != null &&
        (row.direction ? (
          <SignedAmount
            event={{ direction: row.direction, cents: row.cents }}
            size="cell"
          />
        ) : (
          <span className="shrink-0 text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)] tabular-nums">
            {formatAmount(row.cents, { ht: false })}
          </span>
        ))}
    </>
  );
  const box = "flex items-start gap-3 px-5 py-3.5";
  return row.href ? (
    <ViewLink
      href={row.href}
      className={cn(
        box,
        "outline-none hover:bg-[var(--surface-soft)] focus-visible:bg-[var(--surface-soft)]",
      )}
    >
      {body}
    </ViewLink>
  ) : (
    <div className={box}>{body}</div>
  );
}
