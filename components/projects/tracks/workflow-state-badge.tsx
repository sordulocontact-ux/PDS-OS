import { StatusBadge } from "@/components/ui/status-badge";
import { titleTracks } from "@/lib/i18n/fr/title-tracks";
import { workflowStatus } from "@/lib/i18n/fr/workflow-status";
import type { WorkflowCard } from "@/lib/overview/cards";
import { type Tone, workflowStatusTone } from "@/lib/ui/state-tones";

const fr = { titleTracks, workflowStatus };

/**
 * Where a workflow of one scope stands, as the other tables of a project say
 * a state (Sacha, 29/11/2026, after « Sorties »): « À vous » when its next
 * action is the viewer's, else its common status (« En cours »,
 * « Terminé »…). Nothing when it is closed to the viewer.
 */
export function WorkflowStateBadge({
  card,
  state,
}: {
  card: WorkflowCard;
  // A state the common ones do not say (an abandoned title, « Abandonné »).
  state?: { tone: Tone; label: string } | null;
}) {
  if (card.restricted) return null;
  if (state)
    return (
      <StatusBadge size="sm" tone={state.tone}>
        {state.label}
      </StatusBadge>
    );
  const mine = card.status !== "done" && Boolean(card.next?.mine);
  return (
    <StatusBadge
      size="sm"
      tone={mine ? "action" : (workflowStatusTone[card.status] ?? "neutral")}
    >
      {mine
        ? fr.titleTracks.list.mine
        : fr.workflowStatus.statuses[card.status]}
    </StatusBadge>
  );
}
