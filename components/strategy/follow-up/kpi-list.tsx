import { KpiFields } from "@/components/strategy/follow-up/kpi-fields";
import { Rows } from "@/components/ui/rows";
import { formatBriefDate } from "@/lib/framing/assess";
import { strategyFollowUp } from "@/lib/i18n/fr/strategy-follow-up";
import { figure, type KpiRow } from "@/lib/strategy/follow-up-results";

const fr = { strategyFollowUp };

/**
 * Each KPI of the strategy against its latest real value (ticket § 14), a
 * line each: what it measures and its target, then the value read, typed in
 * its field by the owner (01/01/2027: a window for each before), or read by
 * code (Deezer). No value: nothing, never a number; a qualitative KPI is a
 * signal to watch, never scored.
 */
export function KpiList({
  projectId,
  kpis,
  canNote,
  today,
}: {
  projectId: string;
  kpis: KpiRow[];
  canNote: boolean;
  today: string;
}) {
  const t = fr.strategyFollowUp.kpis;
  if (kpis.length === 0)
    return <p className="text-body-md text-muted-foreground">{t.empty}</p>;
  return (
    <Rows label={t.title}>
      {kpis.map((k) => (
        <li
          key={k.id}
          className="grid grid-cols-1 items-start gap-x-6 gap-y-3 px-5 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]"
        >
          <span className="flex min-w-0 flex-col">
            <span className="font-medium break-words">{k.label}</span>
            <span className="text-body-sm text-[color:var(--text-secondary)]">
              {k.kind === "qualitative"
                ? t.qualitative
                : k.target === null
                  ? t.noTarget
                  : t.target(
                      figure(k.target, k.unit),
                      k.dueOn && formatBriefDate(k.dueOn),
                    )}
            </span>
          </span>
          {k.kind === "quantitative" &&
            (canNote && !k.automatic ? (
              <KpiFields projectId={projectId} kpi={k} today={today} />
            ) : (
              <KpiRead kpi={k} />
            ))}
        </li>
      ))}
    </Rows>
  );
}

function KpiRead({ kpi: k }: { kpi: KpiRow }) {
  const t = fr.strategyFollowUp.kpis;
  if (!k.actual)
    return (
      <span className="text-[color:var(--text-tertiary)]">
        {k.unavailable ? t.unavailable : t.noData}
      </span>
    );
  return (
    <span className="flex flex-col">
      <span className="font-medium">{figure(k.actual.value, k.unit)}</span>
      <span className="text-body-sm text-[color:var(--text-secondary)]">
        {[
          t.measuredOn(formatBriefDate(k.actual.on), k.actual.source),
          k.percent !== null && t.progress(k.percent),
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
    </span>
  );
}
