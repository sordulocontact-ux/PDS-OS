import { EngineerThreadSection } from "@/components/master-workflow/engineer-thread-section";
import { MasterStepFrame } from "@/components/master-workflow/master-step-frame";
import {
  leadVersionsOf,
  RoundLead,
} from "@/components/master-workflow/round/round-lead";
import { RoundStep } from "@/components/master-workflow/round/round-step";
import { invoices } from "@/lib/i18n/fr/invoices";
import { loadEngineerMessages } from "@/lib/master-workflow/engineer-thread";
import { masterJourneyContext } from "@/lib/master-workflow/journey-context";
import { loadRoundStep } from "@/lib/master-workflow/round-step";
import { loadMasterTitleScope } from "@/lib/master-workflow/title-scope";
import { packageSubject } from "@/lib/master-workflow/transmission-types";

const fr = { invoices };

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
  const [{ project }, round, messages] = await Promise.all([
    masterJourneyContext(projectId),
    loadRoundStep(projectId, stage, scope?.active.masterId ?? null),
    loadEngineerMessages(projectId),
  ]);
  const versions = leadVersionsOf(round);
  const engineer =
    round.view.engineer?.name ??
    round.link?.contactName ??
    round.inHouse?.name ??
    "";
  const answer =
    versions.length === 0 &&
    round.view.canEdit &&
    messages.some((m) => m.stage === stage && m.status === "open");
  const lead =
    versions.length > 0 ? (
      <RoundLead
        round={round}
        versions={versions}
        engineer={engineer}
        viewerIsOwner={round.view.canEdit}
      />
    ) : answer ? (
      <EngineerThreadSection
        view={round.view}
        messages={messages}
        isDirection={round.isDirection}
        direction={round.direction ?? fr.invoices.team.direction}
      />
    ) : null;
  return (
    <MasterStepFrame
      projectId={projectId}
      stepKey={stage}
      titleScope={scope}
      slots={lead ? { lead } : undefined}
    >
      <RoundStep
        round={round}
        viewerIsOwner={round.view.canEdit}
        projectTitle={packageSubject(project, round.view.titles)}
        leadIds={new Set(versions.map((v) => v.id))}
        threadInLead={answer}
      />
    </MasterStepFrame>
  );
}
