import { MasterStepFrame } from "@/components/master-workflow/master-step-frame";
import {
  leadVersionsOf,
  RoundLead,
} from "@/components/master-workflow/round/round-lead";
import { RoundStep } from "@/components/master-workflow/round/round-step";
import { roundTodos } from "@/components/master-workflow/round/round-todos";
import { StepTodos } from "@/components/shell/journey/step-todos";
import { StepWaiting } from "@/components/shell/journey/step-waiting";
import { loadEngineerMessages } from "@/lib/master-workflow/engineer-thread";
import {
  masterJourneyContext,
  masterTitleJourney,
} from "@/lib/master-workflow/journey-context";
import { roundAwaited } from "@/lib/master-workflow/round-awaited";
import { loadRoundStep } from "@/lib/master-workflow/round-step";
import { loadMasterTitleScope } from "@/lib/master-workflow/title-scope";
import { packageSubject } from "@/lib/master-workflow/transmission-types";

/**
 * The page of the Mixage or the Mastering: the package sent to the
 * engineer, the private link, the rate, the versions, their feedback and
 * the validator's decision. The viewer's gesture heads the step (StepPanel
 * `lead`, `#a-vous`, where Travail opens it): the decision on a version
 * first (lot 4 of Ibé's feedback), else the engineer's question the owner
 * answers (« Répondre à Karim », audit du 29/11/2026, 21).
 */
export async function RoundStepPage({
  projectId,
  stage,
  titre,
}: {
  projectId: string;
  stage: "mix" | "mastering";
  titre: string | null;
}) {
  // A Master of several titles: one title at a time (lot 8).
  const scope = await loadMasterTitleScope(projectId, stage, titre);
  const [{ project, steps: own }, round, messages] = await Promise.all([
    masterJourneyContext(projectId),
    loadRoundStep(projectId, stage, scope?.active.masterId ?? null),
    loadEngineerMessages(projectId),
  ]);
  const steps = scope
    ? await masterTitleJourney(projectId, scope.active.masterId)
    : own;
  // Locked and nothing sent yet: the lock says what opens it, the empty
  // package is not shown inert below it (audit Master, « contenu non
  // affiché »).
  const hidden =
    steps.find((s) => s.key === stage)?.status === "blocked" &&
    round.link === null &&
    !round.inHouse?.assignedAt;
  const versions = leadVersionsOf(round);
  const engineer =
    round.view.engineer?.name ??
    round.link?.contactName ??
    round.inHouse?.name ??
    "";
  const owner = round.view.canEdit;
  const { todos, closed, answer } = roundTodos(round, messages, engineer);
  // Who else the round waits for, under the owner's gestures (the
  // journey names one actor: the viewer's gesture hides the engineer's).
  const awaited = todos.length > 0 ? roundAwaited(round, engineer) : null;
  // The versions to decide count among the gestures, first (one card
  // each, its decision at its foot).
  const items = [
    ...versions.map((version) => ({
      key: `version-${version.id}`,
      bare: true,
      node: (
        <RoundLead
          round={round}
          versions={[version]}
          engineer={engineer}
          viewerIsOwner={owner}
          heading={versions.length + todos.length === 1}
        />
      ),
    })),
    ...todos,
  ];
  const lead =
    items.length > 0 ? (
      <div className="flex flex-col gap-5">
        <StepTodos items={items} />
        {awaited && <StepWaiting who={awaited.who} todo={awaited.todo} />}
      </div>
    ) : null;
  return (
    <MasterStepFrame
      projectId={projectId}
      stepKey={stage}
      titleScope={scope}
      slots={lead ? { lead } : undefined}
    >
      {!hidden && (
        <RoundStep
          round={round}
          viewerIsOwner={owner}
          // The titles the package takes: those whose file is there.
          projectTitle={packageSubject(
            project,
            round.view.titles.filter((title) => title.source),
          )}
          leadIds={new Set(versions.map((v) => v.id))}
          threadInLead={answer}
          closedInLead={closed}
        />
      )}
    </MasterStepFrame>
  );
}
