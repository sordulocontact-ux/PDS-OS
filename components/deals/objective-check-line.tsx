import { IconCheck, IconTriangleWarning } from "nucleo-sharp-essential";
import { StatusBadge } from "@/components/ui/status-badge";
import type { ObjectiveCheck } from "@/lib/deals/objective-check";
import { objectiveCheckTone } from "@/lib/ui/state-tones";
import { cn } from "@/lib/utils";

/**
 * A term against the negotiation objective, on its card (proto « Parcours
 * d'un deal »): « Dans l'objectif » in the success tone, else what the
 * objective asked in the warning tone, an icon each. Computed by the code
 * (checkAgainstObjective).
 */
export function ObjectiveCheckLine({ check }: { check: ObjectiveCheck }) {
  const Icon = check.within ? IconCheck : IconTriangleWarning;
  return (
    <span
      className={cn(
        "flex items-center gap-1.5 text-caption font-medium",
        check.within
          ? "text-[color:var(--tone-success-fg)]"
          : "text-[color:var(--tone-warning-fg)]",
      )}
    >
      <Icon aria-hidden className="size-3.5 shrink-0" />
      {check.label}
    </span>
  );
}

/** A term against the objective in its card's head, where « À vérifier »
 * was (Sacha 02/12/2026: « je voudrais avoir dans l'objectif ou pas »). */
export function ObjectiveCheckBadge({ check }: { check: ObjectiveCheck }) {
  return (
    <StatusBadge
      tone={objectiveCheckTone[check.within ? "within" : "outside"]}
      size="sm"
    >
      {check.label}
    </StatusBadge>
  );
}
