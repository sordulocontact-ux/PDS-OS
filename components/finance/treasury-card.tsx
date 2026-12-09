import { TreasuryChart } from "@/components/finance/treasury-chart";
import {
  ReserveButton,
  StatementButton,
} from "@/components/finance/treasury-forms";
import { MetricCard } from "@/components/ui/metric-card";
import type { Treasury } from "@/lib/finance/treasury";
import { treasury as treasuryText } from "@/lib/i18n/fr/treasury";
import { cn } from "@/lib/utils";
import { formatShortDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

const fr = { treasury: treasuryText };

const amount = (cents: number) => formatAmount(cents, { ht: false });
const day = (value: string) => formatShortDay(value, { bare: true });

// The swatches say how each line is drawn (TreasuryChart): the real balance
// solid ink, its forecast dashed grey (Sacha 15/11/2026: tell them apart),
// the reserve in spaced amber dots.
const LINES = [
  { key: "balanceReal", swatch: "border-solid border-foreground" },
  {
    key: "balanceForecast",
    swatch: "border-dashed border-[color:var(--text-tertiary)]",
  },
  { key: "reserve", swatch: "border-dotted border-[var(--tone-warning-fg)]" },
] as const;

/**
 * The balance of the account and its curve, the head of Finance's overview
 * (Sacha 30/11/2026: Vue d'ensemble and Trésorerie are one page, after his
 * Figma « Vue d'ensemble »): the balance large, the statement it comes
 * from, the large curve with its legend (the low point marked on it). Who
 * writes Finance sets the reserve and updates the balance from here.
 * Without any statement of the account: what to do first.
 */
export function TreasuryCard({
  treasury,
  canManage,
}: {
  treasury: Treasury | null;
  canManage: boolean;
}) {
  const t = fr.treasury;
  const title = t.overview.balance.title;
  if (!treasury)
    return (
      <MetricCard
        title={title}
        value="—"
        size="lg"
        caption={
          canManage
            ? t.overview.noStatement.body
            : t.overview.noStatement.reader
        }
      >
        {canManage && (
          <div>
            <StatementButton first variant="default" />
          </div>
        )}
      </MetricCard>
    );

  return (
    <MetricCard
      title={title}
      value={amount(treasury.todayCents)}
      size="lg"
      caption={t.overview.balance.caption(day(treasury.statement.asOf))}
      action={
        canManage ? (
          <div className="flex flex-wrap items-center gap-2">
            <ReserveButton reserveCents={treasury.reserveCents} />
            <StatementButton />
          </div>
        ) : undefined
      }
      legend={
        <ul
          aria-label={t.chart.legend}
          className="flex flex-wrap gap-x-5 gap-y-1 text-caption text-[color:var(--text-secondary)]"
        >
          {LINES.filter(
            (l) => l.key !== "reserve" || treasury.reserveCents > 0,
          ).map((l) => (
            <li key={l.key} className="flex items-center gap-2">
              <span
                aria-hidden
                className={cn("inline-block w-4 border-t-2", l.swatch)}
              />
              {l.key === "reserve"
                ? `${t.chart.reserve} ${amount(treasury.reserveCents)}`
                : t.chart[l.key]}
            </li>
          ))}
        </ul>
      }
    >
      <TreasuryChart
        points={treasury.points}
        reserveCents={treasury.reserveCents}
        low={treasury.low}
        tall
      />
    </MetricCard>
  );
}
