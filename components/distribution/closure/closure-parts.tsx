import { IconCheck } from "nucleo-sharp-essential";

import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { StatusDot } from "@/components/ui/status-dot";
import type { Reserve } from "@/lib/distribution/closure";
import type { DistributionContext } from "@/lib/distribution/journey-context";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distribution, distributionJourney };

const t = fr.distributionJourney.closure;
const c = fr.distribution.closure;

/**
 * The conditions of a normal closure, as lines ticked or not (audit du
 * 04/12/2026, lot 8: the causes were read twice, here and in the
 * reserves): what is missing is said once, by the reserve below; here
 * only behind ⓘ.
 */
export function ConditionLines({ ctx }: { ctx: DistributionContext }) {
  const r = ctx.closure.readiness;
  return (
    <ul className="flex flex-col divide-y divide-[color:var(--border-hairline)] overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card">
      {r.conditions.map((x) => {
        const why = x.met ? null : r.reserves.find((v) => v.cause === x.key)?.details.join(" · ");
        return (
          <li key={x.key} className="flex items-center gap-2 px-4 py-3">
            {x.met ? (
              <IconCheck aria-hidden className="size-4 shrink-0 text-[color:var(--tone-success-fg)]" />
            ) : (
              <span aria-hidden className="size-4 shrink-0 rounded-full border-[1.5px] border-[color:var(--border-default)]" />
            )}
            <span className={x.met ? undefined : "text-[color:var(--text-secondary)]"}>{x.label}</span>
            <span className="sr-only">{x.met ? t.met : t.unmet}</span>
            {why && <FactSourceHint label={why} />}
          </li>
        );
      })}
    </ul>
  );
}

/** The reserves of a proposal as cards, as the decider reads them: what
 * stays unverified, how critical, and what it is about. */
export function ReserveCards({ reserves }: { reserves: Reserve[] }) {
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
        {reserves.map((r) => (
          <article key={r.cause} className="flex flex-col gap-1.5 rounded-xl border border-[color:var(--border-hairline)] bg-card p-4">
            <span className="flex flex-wrap items-center justify-between gap-2">
              <b className="font-semibold">{r.label}</b>
              <StatusDot tone="warning" label={c.criticalities[r.criticality]} showLabel />
            </span>
            <span className="text-body-sm break-words text-[color:var(--text-secondary)]">{r.details.join(" · ")}</span>
          </article>
        ))}
      </div>
    </div>
  );
}
