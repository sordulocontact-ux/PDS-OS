import { availabilitySaid } from "@/components/production/teams/availability-said";
import { needLabel } from "@/components/production/teams/need-label";
import { StatusBadge } from "@/components/ui/status-badge";
import { productionNeeds } from "@/lib/i18n/fr/production-needs";
import type { ProductionNeed } from "@/lib/production/sheet";
import { productionAvailabilityTone } from "@/lib/ui/state-tones";

const t = productionNeeds;

/** A position for whoever does not organize the shoot: what it is, how many
 * of its places are held, and by whom. */
export function PositionRead({ need }: { need: ProductionNeed }) {
  return (
    <li className="grid gap-x-6 gap-y-2 px-5 py-4 @2xl:grid-cols-[12rem_minmax(0,1fr)]">
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="font-medium break-words">{needLabel(need)}</span>
        <span className="text-caption text-muted-foreground">
          {t.count.held(need.assignments.length, need.headcount)}
        </span>
      </span>
      <span className="flex min-w-0 flex-col gap-2">
        {need.assignments.map((a) => (
          <span key={a.id} className="flex flex-col gap-0.5">
            <span
              className="flex flex-wrap items-center gap-2"
              title={availabilitySaid(a)}
            >
              {a.holder.name}
              <StatusBadge
                size="sm"
                tone={productionAvailabilityTone[a.availability]}
              >
                {t.availability.values[a.availability]}
              </StatusBadge>
            </span>
            {a.note && (
              <span className="text-sm text-muted-foreground">{a.note}</span>
            )}
          </span>
        ))}
        {need.note && (
          <span className="text-sm text-muted-foreground">{need.note}</span>
        )}
      </span>
    </li>
  );
}
