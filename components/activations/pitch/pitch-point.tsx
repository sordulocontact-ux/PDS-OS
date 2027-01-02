import type { ActivationFiche } from "@/lib/activations/fiche";
import { loadPitch } from "@/lib/activations/pitch/queries";
import { emailEnabled } from "@/lib/email/send";
import { todayInParis } from "@/lib/insights/dates";
import type { MarketingAction } from "@/lib/marketing/actions/types";

import { PitchDeposits } from "./pitch-deposits";
import { PitchMeasure } from "./pitch-measure";
import { PitchPrepare } from "./pitch-prepare";

/**
 * A playlists action's point (Sacha, 07/12/2026, proto du parcours
 * Marketing): « Préparer le pitch », « Déposer les pitchs », « Noter les
 * playlists obtenues ». Its gestures belong to whoever writes the campaign;
 * nobody validates a pitch.
 */
export async function PitchPoint({
  projectId,
  action,
  fiche,
  part,
}: {
  projectId: string;
  action: MarketingAction;
  fiche: ActivationFiche;
  part: "prepare" | "launch" | "measure";
}) {
  const a = fiche.activation;
  // Its own release (a title's listen link), not a collective's single row.
  const view = await loadPitch(
    projectId,
    a.id,
    action.releaseRowId ?? action.release.id,
  );
  const today = todayInParis();
  if (part === "prepare")
    return (
      <PitchPrepare
        projectId={projectId}
        activationId={a.id}
        view={view}
        releaseDate={action.release.date}
        editable={
          fiche.canWrite &&
          (a.status === "to_prepare" || a.status === "blocked")
        }
      />
    );
  if (part === "launch")
    return (
      <PitchDeposits
        projectId={projectId}
        activationId={a.id}
        view={view}
        releaseDate={action.release.date}
        today={today}
        canAct={fiche.canWrite && a.status === "in_progress"}
        canPitch={
          fiche.canWrite &&
          (a.status === "in_progress" || a.status === "done_declared")
        }
        emailOn={emailEnabled()}
        closed={a.status === "done_declared" || a.status === "closed"}
      />
    );
  return (
    <PitchMeasure
      projectId={projectId}
      activationId={a.id}
      view={view}
      canAct={
        fiche.canWrite && a.status !== "closed" && a.status !== "cancelled"
      }
      closed={a.status === "closed"}
      today={today}
    />
  );
}
