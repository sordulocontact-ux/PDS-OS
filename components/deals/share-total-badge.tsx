import { IconCheck } from "nucleo-sharp-essential";

import { StatusBadge } from "@/components/ui/status-badge";
import { shareTotalTone } from "@/lib/ui/state-tones";

/**
 * The total of a split of the master, as a pill beside its label (proto
 * « Parcours d'un deal » v5, as Revelator): « ✓ 100 % » in green when the
 * shares hold (the artist's rest closes them), else what is still to do.
 * Updated while typing by its form.
 */
export function ShareTotalBadge({
  complete,
  completeLabel,
  incompleteLabel,
}: {
  complete: boolean;
  completeLabel: string;
  incompleteLabel: string;
}) {
  return (
    <StatusBadge
      tone={shareTotalTone[complete ? "complete" : "incomplete"]}
      aria-live="polite"
    >
      {complete && <IconCheck aria-hidden className="size-3.5" />}
      {complete ? completeLabel : incompleteLabel}
    </StatusBadge>
  );
}
