import { ActivationDetail } from "@/components/activations/journey/activation-detail";
import { PitchPoint } from "@/components/activations/pitch/pitch-point";
import { loadActivationsBoard } from "@/lib/activations/board";
import { loadActivationFiche } from "@/lib/activations/fiche";
import { loadLevers } from "@/lib/activations/levers";
import { loadActivationPeople } from "@/lib/activations/people";
import { requireApproved } from "@/lib/auth/dal";
import { loadPublishFacts } from "@/lib/marketing/actions/publish";
import { actionDays, actionDaysLabel } from "@/lib/marketing/actions/when";
import { canEditProject } from "@/lib/projects/edit-access";
import { getProject } from "@/lib/projects/queries";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import type {
  ActionPoint,
  MarketingAction,
} from "@/lib/marketing/actions/types";
import { cn } from "@/lib/utils";

import { BriefFact } from "@/components/marketing/strategy/brief-lines";

import { PublishFacts } from "./publish-facts";
import { StartActionButton } from "./start-buttons";
import { WaitingLine } from "./locked-point";

const t = marketingActions;

const gestureTitle =
  "text-[length:var(--type-body-xl)] leading-[var(--type-body-xl-lh)] font-semibold first-letter:uppercase";

/**
 * A point carried by the action's activation: « Préparer » and « Lancer »
 * (its gestures, its module: creators, media, agency, messages, press
 * kit), the publication of a content, « Résultats » / « Mesurer » (proof,
 * snapshots, closing). Without an activation yet, the owner starts it.
 */
export async function ActivationPoint({
  projectId,
  action,
  point,
}: {
  projectId: string;
  action: MarketingAction;
  point: ActionPoint;
}) {
  const dated = (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card">
      <BriefFact
        label={
          point.key === "diffusion"
            ? t.view.diffusionOn
            : point.key === "publish"
              ? t.view.publishOn
              : actionDaysLabel(action, t.view.launchOn)
        }
        value={actionDays(action) ?? t.view.noDate}
        source={t.action.source}
      />
    </div>
  );
  const publication = point.key === "publish" || point.key === "diffusion";
  // A content's publication (Sacha, 07/12/2026): its day, its platforms
  // from the Fiche, its delivered file; « C'est programmé » declares it.
  const publishFacts = publication
    ? await (async () => {
        const [facts, access, project] = await Promise.all([
          loadPublishFacts(action),
          requireApproved(),
          getProject(projectId),
        ]);
        return (
          <PublishFacts
            projectId={projectId}
            action={action}
            diffusion={point.key === "diffusion"}
            facts={facts}
            canFill={Boolean(project && canEditProject(access, project))}
          />
        );
      })()
    : null;
  if (!action.refs.activationId && publishFacts) {
    const actor = point.actor;
    return (
      <>
        {actor?.viewer ? (
          <h2 className={gestureTitle}>{actor.todo}</h2>
        ) : actor ? (
          <WaitingLine name={actor.name} todo={actor.todo} />
        ) : null}
        {publishFacts}
        {actor?.viewer && (
          <StartActionButton
            projectId={projectId}
            actionId={action.id}
            what="activation"
            label={t.publish.scheduled}
          />
        )}
      </>
    );
  }
  if (!action.refs.activationId) {
    const actor = point.actor;
    return (
      <>
        {actor?.viewer ? (
          <StartActionButton
            projectId={projectId}
            actionId={action.id}
            what="activation"
            label={actor.todo}
          />
        ) : actor ? (
          <WaitingLine name={actor.name} todo={actor.todo} />
        ) : null}
        {dated}
      </>
    );
  }
  const access = await requireApproved();
  const [board, people, fiche] = await Promise.all([
    loadActivationsBoard(projectId),
    loadActivationPeople(projectId),
    loadActivationFiche(projectId, action.refs.activationId, access),
  ]);
  const levers = await loadLevers(projectId, board.data.activations);
  const part =
    point.key === "results" || point.key === "measure"
      ? "measure"
      : point.key === "launch"
        ? "launch"
        : "prepare";
  // A form reads in one column, its title with it (the Fiche, the pitch).
  const form = action.type === "pitch" && part === "prepare";
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-5",
        form && "mx-auto w-full max-w-3xl",
      )}
    >
      {/* The viewer's gesture heads the point (PRINCIPES 1); its button is
          at the foot, after what it prepares (lot 6). */}
      {point.actor?.viewer && (
        <h2 id="a-vous" className={gestureTitle}>
          {point.actor.todo}
        </h2>
      )}
      {part !== "measure" && action.type !== "pitch" && (publishFacts ?? dated)}
      {fiche && (
        <ActivationDetail
          fiche={fiche}
          access={access}
          people={people}
          briefVersion={levers.briefVersion}
          part={part}
          ownModule={
            action.type === "pitch" ? (
              <PitchPoint
                projectId={projectId}
                action={action}
                fiche={fiche}
                part={part}
              />
            ) : undefined
          }
        />
      )}
    </div>
  );
}
