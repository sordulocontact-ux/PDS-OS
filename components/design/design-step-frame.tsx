import { notFound } from "next/navigation";

import { DesignWhoDoesWhatButton } from "@/components/design/roles/design-roles";
import { ContactLinksSection } from "@/components/portal/contact-links-section";
import { JourneyFrieze } from "@/components/marketing/plan/journey-frieze";
import { ObjectPage } from "@/components/marketing/plan/object-page";
import {
  StepPanel,
  type StepSlots,
} from "@/components/shell/journey/step-panel";
import { ModuleAttention } from "@/components/shell/module/module-attention";
import {
  StepBlockers,
  StepToolsBlock,
} from "@/components/shell/module/step-tools-block";
import { designJourneyContext } from "@/lib/design/journey-context";
import type { DesignStepKey } from "@/lib/design/journey";
import { designJourney } from "@/lib/i18n/fr/design-journey";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import { stepChoiceKey, type StepRef } from "@/lib/step-tools/model";
import { isLocked } from "@/lib/ui/journey";

const fr = { designJourney, designSteps, marketingActions };

const t = fr.designJourney;

/**
 * The frame of a Conception step (docs/VISION-UX.md § 4, JourneyLayout): the
 * journey on the left, on its right the Marketing's head (trail « Projet ›
 * Marketing › Conception › Étape », its pills, h1 = the step's title, its
 * why, « Qui fait quoi ») then the step's content and its tools. A locked
 * step stays readable (StepPanel makes it inert).
 */
export async function DesignStepFrame({
  projectId,
  stepKey,
  children,
  ...slots
}: StepSlots & {
  projectId: string;
  stepKey: DesignStepKey;
  children: React.ReactNode;
}) {
  const ctx = await designJourneyContext(projectId);
  if (!ctx) notFound();
  const { steps, people, data } = ctx;
  const step = steps.find((s) => s.key === stepKey);
  if (!step) notFound();
  const stepRef: StepRef = { projectId, module: "design", stepKey };
  const choices = steps.map((s) => ({
    key: stepChoiceKey({ module: "design", stepKey: s.key }),
    label: s.title,
  }));
  const open = data.stage?.state === "in_progress";
  // The Direction créative: the Conception's global steps; the Fiches are
  // in the actions (Marketing par action, 03/12/2026).
  const points = steps.filter((s) => s.key !== "sheets");
  return (
    <ObjectPage
      projectId={projectId}
      title={fr.marketingActions.page.creative}
      frieze={<JourneyFrieze steps={points} open={stepKey} />}
      actions={
        <DesignWhoDoesWhatButton
          projectId={projectId}
          scope="direction"
          sheetId={null}
          people={people.direction}
          ownerName={ctx.project.ownerName}
          members={people.members}
          suggestions={people.suggestions}
          canAssign={ctx.isOwner && open}
          canEditValidators={ctx.isOwner && open}
          responsibleLabel={t.roles.creative}
          personLinks={<ContactLinksSection projectId={projectId} />}
        />
      }
    >
      <ModuleAttention stepRef={stepRef} modules={["design"]} steps={choices} />
      <StepPanel
        step={step}
        steps={steps}
        blockedLabel={t.blocked}
        {...slots}
        // Outside the inert content of a locked step (StepPanel).
        blockers={
          <>
            {slots.blockers}
            <StepBlockers stepRef={stepRef} steps={choices} />
          </>
        }
        notes={
          <>
            {slots.notes}
            <StepToolsBlock
              stepRef={stepRef}
              steps={choices}
              locked={isLocked(step.status)}
            />
          </>
        }
      >
        {children}
      </StepPanel>
    </ObjectPage>
  );
}
