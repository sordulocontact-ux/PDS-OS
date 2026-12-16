import { ObjectiveCheckBadge } from "@/components/deals/objective-check-line";
import { StatusBadge } from "@/components/ui/status-badge";
import { gaugePercent, type BandRow } from "@/lib/deals/objective-band";
import { shareNumber } from "@/lib/deals/objective";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";
import { proposalTone } from "@/lib/ui/state-tones";
import { cn } from "@/lib/utils";

const t = dealNegotiation.band;

/** The objective's zone on a 0 to 100 % rail, its two limits written under
 * it, and the share on the table as a dot (hollow while PO's reading is
 * not checked). Decorative: the row says the same in words. */
function ShareGauge({
  min,
  max,
  at,
  pending,
}: {
  min: number;
  max: number;
  at: number | null;
  pending: boolean;
}) {
  const lo = gaugePercent(min);
  const hi = gaugePercent(max);
  const tick =
    "absolute top-[18px] -translate-x-1/2 text-micro text-[color:var(--text-tertiary)] tabular-nums";
  return (
    <div aria-hidden className="relative h-7 min-w-0">
      <span className="absolute inset-x-0 top-[9px] h-1.5 rounded-full bg-[var(--surface-sunken)]" />
      <span
        className="absolute top-[9px] h-1.5 rounded-full bg-[var(--tone-success-fg)] opacity-45"
        style={{ left: `${lo}%`, width: `${hi - lo}%` }}
      />
      <span className={tick} style={{ left: `${lo}%` }}>
        {shareNumber(min)}
      </span>
      <span className={tick} style={{ left: `${hi}%` }}>
        {shareNumber(max)}
      </span>
      {at !== null && (
        <span
          className={cn(
            "absolute top-1 -ml-2 size-4 rounded-full border-2",
            pending
              ? "border-[var(--selection)] bg-[var(--surface-raised)]"
              : "border-[var(--surface-raised)] bg-[var(--text-primary)]",
          )}
          style={{ left: `${gaugePercent(at)}%` }}
        />
      )}
    </div>
  );
}

function BandLine({ row }: { row: BandRow }) {
  const range =
    row.goal.kind === "range"
      ? dealObjective.read.span(
          shareNumber(row.goal.min),
          shareNumber(row.goal.max),
        )
      : row.goal.text;
  return (
    <div className="grid items-center gap-x-4 gap-y-1.5 sm:grid-cols-[minmax(8rem,11rem)_minmax(10rem,1fr)_auto]">
      <span className="text-body-sm text-[color:var(--text-secondary)]">
        {row.label}
      </span>
      {row.goal.kind === "range" ? (
        <>
          <ShareGauge
            min={row.goal.min}
            max={row.goal.max}
            at={row.shown?.at ?? null}
            pending={row.shown?.pending ?? false}
          />
          <span className="sr-only">{t.goal(range)}</span>
        </>
      ) : (
        <span className="text-body-sm text-[color:var(--text-secondary)]">
          {row.goal.text}
        </span>
      )}
      <span className="flex max-w-[22rem] flex-wrap items-center gap-2 sm:justify-end">
        {row.shown ? (
          <>
            <b className="text-body-md font-semibold">{row.shown.text}</b>
            {row.shown.pending && (
              <StatusBadge tone={proposalTone.proposed} size="sm">
                {t.toCheck}
              </StatusBadge>
            )}
            {row.check && <ObjectiveCheckBadge check={row.check} />}
          </>
        ) : (
          <span className="text-body-sm text-[color:var(--text-tertiary)]">
            {row.goal.kind === "range" ? range : t.todo}
          </span>
        )}
      </span>
    </div>
  );
}

/**
 * « Objectif de négociation » above the groups (proto
 * docs/protos/negociation-deal.html, v4 « Face à l'objectif »): what is on
 * the table face to what the direction validated, to read at once whether
 * the deal holds. It carries the verdicts, so the cards do not repeat them.
 * Rows computed by `objectiveBand` (the code); none, no frame.
 */
export function ObjectiveBand({ rows }: { rows: BandRow[] }) {
  if (rows.length === 0) return null;
  return (
    <section
      aria-label={t.title}
      className="flex flex-col gap-3.5 rounded-xl border border-[color:var(--border-hairline)] bg-card p-4"
    >
      <h3 className="text-body-md font-semibold">{t.title}</h3>
      {rows.map((row) => (
        <BandLine key={row.key} row={row} />
      ))}
    </section>
  );
}
