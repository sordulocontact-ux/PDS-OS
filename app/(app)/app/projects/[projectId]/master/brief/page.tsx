import { loadRelease, PROJECT_RELEASE } from "@/lib/release/queries";
import { createClient } from "@/lib/supabase/server";
import { DirectionAnswerCards } from "@/components/master-workflow/brief/cards/direction-answer-cards";
import {
  BriefStep,
  isOpenForViewer,
} from "@/components/master-workflow/brief/brief-step";
import { QuestionList } from "@/components/master-workflow/brief-questions";
import { MasterStepFrame } from "@/components/master-workflow/master-step-frame";
import { ContractGapsCallout } from "@/components/legal/contract-gaps-notice";
import { can } from "@/lib/auth/access";
import { loadContractGaps } from "@/lib/legal/contract-gaps";
import { loadBriefTitleDirections } from "@/lib/master-workflow/brief-titles";
import { loadBriefStep } from "@/lib/master-workflow/brief-step";
import { masterExchangeDefaults } from "@/lib/master-workflow/exchange-defaults";
import { liveTransmission } from "@/lib/master-workflow/journey";
import { masterJourneyContext } from "@/lib/master-workflow/journey-context";
import { loadMasterTitleScope } from "@/lib/master-workflow/title-scope";

/** The project's release day (its release, else its due date). */
async function loadProjectReleaseDay(projectId: string) {
  const supabase = await createClient();
  try {
    const release = await loadRelease(supabase, projectId, PROJECT_RELEASE);
    return release?.planned_release_date ?? null;
  } catch (error) {
    console.error("loadProjectReleaseDay:", error);
    return null;
  }
}

// Master, Brief: what the engineers will receive, as a document whose facts
// are changed in place, then recorded by the project's owner.
export default async function ProjectMasterBriefPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/master/brief">) {
  const [{ projectId }, { titre }] = await Promise.all([params, searchParams]);
  const { access, project, facts, steps } =
    await masterJourneyContext(projectId);
  // One Brief for all the titles (décision 4): a title named in the address
  // stays in the trail, to find it again on the next step (lot 8); opened
  // without one (the button of the Master's entry), it is the project's,
  // « Master / Brief » and its common journey, never a title chosen by the
  // code (audit du 29/11/2026, VISION-UX § 3).
  const asked = typeof titre === "string" ? titre : null;
  const scope = await loadMasterTitleScope(projectId, "brief", asked);
  const step = await loadBriefStep(
    project,
    access,
    liveTransmission(facts, "mix")?.createdAt ?? null,
  );
  const [exchange, releaseGaps, own, release] = await Promise.all([
    step.view.canEdit
      ? masterExchangeDefaults(step.view, project.ownerPersonId)
      : null,
    // A collective (lot 12 bis, décision 6): the contracts not signed that
    // hold its release, said while the Brief is prepared (nothing is
    // blocked here); never the shoot, which is not the Master's (audit du
    // 29/11/2026).
    project.collective
      ? loadContractGaps(projectId, "release")
      : Promise.resolve([]),
    // A collective's artistic direction: once, each title's own apart
    // (PDS MIC 3, 04).
    scope?.collective ? loadBriefTitleDirections(projectId) : null,
    // The release the Brief's dates count from (the Planche's lane).
    loadProjectReleaseDay(projectId),
  ]);
  const titles =
    scope && own
      ? scope.choices.map((c) => ({
          masterId: c.masterId,
          label: c.label,
          source: c.source,
          own: own.get(c.masterId) ?? {
            direction: null,
            references: null,
            constraints: null,
          },
        }))
      : null;
  // A question asked to the viewer comes first, the Brief folded under it
  // (lot 4 of Ibé's feedback). The direction: she writes it in its cards
  // (audit du 04/12/2026, lot 4, « Dans les cartes »), never read by PO.
  const mine = step.questions.questions.filter(isOpenForViewer);
  const direction = mine.find((q) => q.dimension === "direction");
  const rest = mine.filter((q) => q !== direction);
  const lead =
    mine.length > 0 ? (
      <div className="flex flex-col gap-6">
        {direction && (
          <DirectionAnswerCards
            projectId={projectId}
            questionId={direction.id}
            title={project.title}
            owner={project.ownerName ?? ""}
            initial={{
              direction: step.view.brief.direction ?? "",
              references: step.view.brief.references ?? "",
              constraints: step.view.brief.constraints ?? "",
            }}
          />
        )}
        {rest.length > 0 && (
          <QuestionList
            projectId={projectId}
            questions={rest}
            canApply={false}
          />
        )}
      </div>
    ) : null;
  return (
    <MasterStepFrame
      projectId={projectId}
      stepKey="brief"
      titleScope={asked ? scope : null}
      slots={lead ? { lead } : undefined}
    >
      <ContractGapsCallout
        projectId={projectId}
        shoot={[]}
        release={
          // On a title's Brief, that title's only.
          asked && scope
            ? releaseGaps.filter((g) => g.titleId === scope.active.titleId)
            : releaseGaps
        }
        canOpenLegal={can(access, "manage_legal")}
      />
      <BriefStep
        step={step}
        exchange={exchange}
        ownerName={project.ownerName}
        projectTitle={project.title}
        titles={titles}
        lead={mine.length > 0}
        steps={steps}
        release={release}
        releaseName={project.title}
      />
    </MasterStepFrame>
  );
}
