import { StrategyPart } from "@/components/strategy/strategy-part";
import { ToneCallout } from "@/components/ui/tone-callout";
import { ViewLink } from "@/components/ui/view-link";
import { formatBriefDate } from "@/lib/framing/assess";
import { strategyDispositif } from "@/lib/i18n/fr/strategy-dispositif";
import type { LegalDependency, OpenNeed } from "@/lib/strategy/queries";

const fr = { strategyDispositif };

/**
 * Prerequisites the Dispositif depends on (MKT-S1-07), read from the
 * Juridique and the Cadrage, never typed again nor classed as levers: each
 * open legal action with its responsible and date, opening where it is
 * done in the Juridique, then the Cadrage's legal needs not yet in the
 * Juridique's plan.
 */
export function LegalDependencies({
  dependencies,
  needs,
}: {
  dependencies: LegalDependency[];
  needs: OpenNeed[];
}) {
  const t = fr.strategyDispositif.legal;
  if (dependencies.length === 0 && needs.length === 0) return null;
  return (
    <StrategyPart
      id="legal-dependencies"
      title={t.title}
      description={t.description}
    >
      <ul className="flex flex-col gap-1.5 text-sm">
        {dependencies.map((d) => (
          <li key={d.id} className="flex flex-wrap gap-x-2">
            <ViewLink
              href={d.href}
              className="font-medium underline-offset-2 hover:underline"
            >
              {d.label}
            </ViewLink>
            <span className="text-[color:var(--text-secondary)]">
              {[
                t.statuses[d.status as keyof typeof t.statuses] ?? d.status,
                d.responsibleName && t.responsible(d.responsibleName),
                d.dueOn && t.due(formatBriefDate(d.dueOn)),
                t.source,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </li>
        ))}
      </ul>
      {needs.length > 0 && (
        <ToneCallout tone="info">
          {t.needs(needs.map((n) => n.label).join(", "))}
        </ToneCallout>
      )}
    </StrategyPart>
  );
}
