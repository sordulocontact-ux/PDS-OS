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

// Master, Brief: what the engineers will receive, as a document whose facts
// are changed in place, then recorded by the project's owner.
export default async function ProjectMasterBriefPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/master/brief">) {
  const [{ projectId }, { titre }] = await Promise.all([params, searchParams]);
  const { access, project, facts } = await masterJourneyContext(projectId);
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
  const [exchange, releaseGaps, own] = await Promise.all([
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
  // A question asked to the viewer (Nadia's answer) comes first, the Brief
  // folded under it (lot 4 of Ibé's feedback).
  const mine = step.questions.questions.filter(isOpenForViewer);
  return (
    <MasterStepFrame
      projectId={projectId}
      stepKey="brief"
      titleScope={asked ? scope : null}
      slots={
        mine.length > 0
          ? {
              lead: (
                <QuestionList
                  projectId={projectId}
                  questions={mine}
                  canApply={false}
                />
              ),
            }
          : undefined
      }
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
      />
    </MasterStepFrame>
  );
}
