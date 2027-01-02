import { notFound } from "next/navigation";

import { FramingStepFrame } from "@/components/framing/framing-step-frame";
import { BriefDrift } from "@/components/plan/brief-drift";
import { LaunchWorkflowButton } from "@/components/plan/launch-workflow-button";
import { PlanBoard } from "@/components/plan/plan-board";
import { PlanCard } from "@/components/plan/plan-card";
import { PlanColumns } from "@/components/plan/plan-columns";
import { PlanStepsSection } from "@/components/plan/plan-steps-section";
import { Fold } from "@/components/ui/fold";
import { briefDrift } from "@/lib/framing/brief-drift";
import { framingJourneyContext } from "@/lib/framing/journey-context";
import { workflowsToLaunch } from "@/lib/framing/plan-to-launch";
import { fr } from "@/lib/i18n/fr";
import { cardStatus, planCards } from "@/lib/plan/cards";
import { PLAN_COLUMNS, proposePlan, type PlanColumn } from "@/lib/plan/propose";
import { loadLaunchedPlan } from "@/lib/plan/queries";
import { stepStatus } from "@/lib/plan/steps";
import { loadWorkflowStates } from "@/lib/workflow-status/load";
import { applicableWorkflows } from "@/lib/workflow-status/rules";

/**
 * Cadrage › Plan du projet (proto « cadrage-simple.html » v2, Sacha
 * 04/12/2026): the fil conducteur from now to the release — Focus, Pendant
 * ce temps, Ensuite —, one card per workflow and one for the Marketing, a
 * date only for the master final; the owner changes a pilot on its card
 * and « Lancer le plan » starts every workflow. Launched, the same cards
 * with their real state; a workflow left out (« Hors du plan ») is added
 * from here, the steps' table stays folded.
 */
export default async function FramingPlanPage({
  params,
}: PageProps<"/app/projects/[projectId]/framing/plan">) {
  const { projectId } = await params;
  const ctx = await framingJourneyContext(projectId);
  if (!ctx) notFound();
  const { k, stage, canEdit, project } = ctx;
  const t = fr.framingJourney.plan;
  const validated = stage === "validated";
  const [launched, flows] = validated
    ? await Promise.all([
        loadLaunchedPlan(projectId),
        loadWorkflowStates(projectId),
      ])
    : [null, null];
  // A step with no pilot of its own is the project owner's.
  const plan = launched && {
    ...launched,
    items: launched.items.map((i) => ({
      ...i,
      ownerName: i.ownerName ?? project.ownerName,
    })),
  };
  const drift = validated ? briefDrift(k) : [];
  const targetRow = k.framing.briefRows.find(
    (r) => r.field_key === "target_date" && r.status === "confirmed",
  );
  const target = typeof targetRow?.value === "string" ? targetRow.value : null;

  let body: React.ReactNode = null;
  if (validated && flows && !plan)
    body = (
      <PlanBoard
        projectId={projectId}
        items={proposePlan(k)}
        members={k.framing.members}
        editable={canEdit}
        context={{ states: flows.states, targetDate: target }}
      />
    );
  else if (plan && flows) {
    // Stratégie, Master, Juridique left out of the plan wait until added
    // (« Ajouter et lancer »). Only those the project has.
    const applies = applicableWorkflows({
      type: project.type,
      masterCount: project.masters.length + project.emptyTitles,
      collective: project.collective,
    });
    const { absent } = workflowsToLaunch(plan.items, applies);
    const cards = planCards(plan.items.map((i) => ({ ...i, key: i.id })));
    const byColumn = Object.fromEntries(
      PLAN_COLUMNS.map((column) => [
        column,
        cards
          .filter((c) => c.column === column)
          .map((card) => {
            // A workflow a plan launched before « Lancer le plan » started
            // them all, still waiting (« Lancer maintenant »).
            const waiting = card.items.find((i) => i.workflow && !i.launchedAt);
            const lead = card.items[0];
            return (
              <li key={card.key} className="min-w-0">
                <PlanCard
                  title={card.title}
                  sub={card.sub}
                  status={cardStatus(
                    card.items.map((i) => stepStatus(i, flows.states)),
                  )}
                  pilot={lead.ownerName}
                  dueDate={card.dueDate}
                  actions={
                    canEdit &&
                    waiting?.workflow && (
                      <LaunchWorkflowButton
                        projectId={projectId}
                        workflow={waiting.workflow}
                        pilot={waiting.ownerName}
                      />
                    )
                  }
                />
              </li>
            );
          }),
      ]),
    ) as Record<PlanColumn, React.ReactNode[]>;
    body = (
      <>
        <div className="max-w-[51.25rem]">
          <PlanColumns cards={byColumn} targetDate={target} />
        </div>
        {absent.length > 0 && (
          <section className="flex flex-col gap-2">
            <h3 className="text-body-md font-semibold">
              {fr.framingIntel.plan.absentTitle}
            </h3>
            <ul className="flex flex-wrap gap-3">
              {absent.map((w) => (
                <li key={w} className="flex items-center gap-2 text-body-md">
                  {fr.framingIntel.plan.workflows[w]}
                  {canEdit && (
                    <LaunchWorkflowButton
                      projectId={projectId}
                      workflow={w}
                      pilot={project.ownerName}
                    />
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
        <Fold summary={t.stepsTitle}>
          <PlanStepsSection
            projectId={projectId}
            plan={plan}
            flows={flows}
            members={k.framing.members}
            editable={canEdit}
          />
        </Fold>
      </>
    );
  }

  return (
    <FramingStepFrame projectId={projectId} stepKey="plan">
      <div className="flex flex-col gap-5">
        {validated && <BriefDrift projectId={projectId} changes={drift} />}
        {body}
      </div>
    </FramingStepFrame>
  );
}
