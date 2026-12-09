import {
  IconCalendarDays,
  IconChartBarTrendUp,
  IconFeather,
  IconMoneyBillCoin,
  IconStar,
  IconTarget,
} from "nucleo-sharp-essential";

import { FactCard, FactCards } from "@/components/ui/fact-card";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { ProgressBar } from "@/components/ui/progress-bar";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import type { BriefData } from "@/lib/marketing/strategy/brief-data";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

import { BriefTextCard } from "./brief-text-card";

const t = marketingStrategy;
const f = t.facts;

/** What the exchange said of a value, under it. */
function quoteOf(field: BriefData["positioning"]): string | null {
  const p = field?.provenance;
  return (p?.kind === "call" || p?.kind === "voice") && p.quote
    ? `« ${p.quote} »`
    : null;
}

/**
 * The facts of the Brief in cards (proto « Planche 3 »), each with its icon
 * before its label: what the Cadrage decided, read with its source behind ⓘ
 * — the release day (a collective's are on its lanes), the envelope with its
 * one « reste » and its bar, the objective, the KPIs, the priority —, then
 * the positioning and the public, slots to fill on the spot, and the
 * narrative when one was written.
 */
export function BriefFacts({
  projectId,
  brief,
  editable,
}: {
  projectId: string;
  brief: BriefData;
  editable: boolean;
}) {
  const single = brief.releases.length === 1 ? brief.releases[0] : null;
  const kpis = brief.kpis
    .map((k) => [k.target, k.metric, k.period].filter(Boolean).join(" "))
    .filter(Boolean)
    .join(", ");
  const env = brief.envelopeCents;
  const rest = brief.restCents;
  const source = (label: string) => <FactSourceHint label={label} />;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <FactCards>
        {single && (
          <FactCard
            label={f.releaseOn}
            icon={IconCalendarDays}
            value={
              single.date ? (
                <span className="tabular-nums">{formatDay(single.date)}</span>
              ) : (
                f.dateUnset
              )
            }
            badge={source(f.sources.framingTime)}
          />
        )}
        <FactCard
          label={f.envelope}
          icon={IconMoneyBillCoin}
          value={
            env !== null ? (
              <span className="tabular-nums">{formatAmount(env)}</span>
            ) : (
              f.envelopeUnset
            )
          }
          badge={source(f.sources.framingBudget)}
          note={
            env !== null && rest !== null ? (
              <span className="mt-auto flex flex-col gap-2 pt-1">
                <span className="text-[length:var(--type-caption)] text-[color:var(--text-secondary)] tabular-nums">
                  {f.rest(formatAmount(rest))}
                </span>
                <ProgressBar
                  value={env - rest}
                  max={env}
                  label={f.restLabel}
                  tone={rest < 0 ? "error" : "ink"}
                  size="sm"
                />
              </span>
            ) : undefined
          }
        />
        {brief.objective && (
          <FactCard
            label={f.objective}
            icon={IconTarget}
            value={brief.objective}
            badge={source(f.sources.framingObjective)}
          />
        )}
        {kpis && (
          <FactCard
            label={f.kpis}
            icon={IconChartBarTrendUp}
            value={kpis}
            badge={source(f.sources.framingObjective)}
          />
        )}
        {brief.priority && (
          <FactCard
            label={f.priority}
            icon={IconStar}
            value={brief.priority}
            badge={source(f.sources.framingObjective)}
          />
        )}
      </FactCards>
      <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
        <BriefTextCard
          projectId={projectId}
          field="positioning"
          value={brief.positioning?.value ?? null}
          note={quoteOf(brief.positioning)}
          editable={editable}
        />
        <BriefTextCard
          projectId={projectId}
          field="audiences"
          value={brief.audience.value}
          note={quoteOf(brief.audience.field)}
          editable={editable}
        />
        {brief.narrative && (
          <FactCard
            label={f.narrative}
            icon={IconFeather}
            value={brief.narrative}
          />
        )}
      </div>
    </div>
  );
}
