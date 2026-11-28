import { LotButton } from "@/components/legal/plan/lot-button";
import { NameChip, NameChips } from "@/components/ui/name-chip";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { WorkLot } from "@/lib/legal/plan/work";
import { cn } from "@/lib/utils";
import { formatDay } from "@/lib/utils/day";

const fr = { legalDemarches };

/**
 * A lot of the Plan d'action (PDS MIC 3, 10, maquette « plan multi-
 * artistes »): the gesture and how many, who or which titles it is about,
 * what it frees, one button. `priority`: the first lot, in head of the
 * page — « Priorité », who answers for it and by when, its button filled;
 * every other lot's button is outlined (one main button per zone).
 */
export function LotCard({
  projectId,
  lot,
  priority = false,
}: {
  projectId: string;
  lot: WorkLot;
  priority?: boolean;
}) {
  const w = fr.legalDemarches.work;
  const meta = priority
    ? [lot.responsible, lot.due ? w.due(formatDay(lot.due)) : null]
        .filter(Boolean)
        .join(" · ")
    : null;
  return (
    <article
      className={cn(
        "flex flex-wrap items-start justify-between gap-x-6 gap-y-3 rounded-xl border bg-card",
        priority
          ? "border-[color:var(--selection)] p-5"
          : "border-[color:var(--border-hairline)] px-4 py-3.5",
      )}
    >
      <div className="flex min-w-0 flex-1 basis-80 flex-col gap-2">
        {priority && (
          <span className="text-[length:var(--type-caption)] leading-[var(--type-caption-lh)] font-semibold text-[color:var(--selection)]">
            {w.priority}
          </span>
        )}
        <div className="flex flex-col gap-0.5">
          <h3
            className={cn(
              "font-semibold break-words",
              priority &&
                "text-[length:var(--type-body-lg)] leading-[var(--type-body-lg-lh)]",
            )}
          >
            {lot.title}
          </h3>
          {(meta || lot.impact) && (
            <p className="text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]">
              {[meta, lot.impact].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
        {lot.who.length > 0 && (
          <NameChips>
            {lot.who.map((who) => (
              <NameChip
                key={`${who.label}-${who.href ?? ""}`}
                name={who.label}
                href={who.href ?? undefined}
              />
            ))}
          </NameChips>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        {lot.action ? (
          <LotButton
            projectId={projectId}
            label={lot.action.label}
            run={lot.action.run}
            primary={priority}
          />
        ) : (
          lot.responsible && (
            <span className="max-w-60 text-right text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
              {w.ownerOnly(lot.responsible)}
            </span>
          )
        )}
      </div>
    </article>
  );
}
