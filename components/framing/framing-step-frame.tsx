import { notFound } from "next/navigation";

import { ProjectHeader } from "@/components/projects/project-header";
import { JourneyLayout } from "@/components/shell/journey/journey-layout";
import { JourneyStepsFrieze } from "@/components/shell/journey/journey-steps-frieze";
import {
  StepPanel,
  type StepSlots,
} from "@/components/shell/journey/step-panel";
import { ModuleAttention } from "@/components/shell/module/module-attention";
import {
  StepBlockers,
  StepToolsBlock,
} from "@/components/shell/module/step-tools-block";
import { WhoDoesWhatButton } from "@/components/shell/module/who-does-what-button";
import { framingJourneyContext } from "@/lib/framing/journey-context";
import type { FramingStepKey } from "@/lib/framing/journey";
import { framingJourney } from "@/lib/i18n/fr/framing-journey";
import { stepChoiceKey, type StepRef } from "@/lib/step-tools/model";

const fr = { framingJourney };

const t = fr.framingJourney;

/**
 * The frame of a Cadrage step (proto « cadrage-simple.html », Sacha
 * 04/12/2026; JourneyLayout `frieze`, the pattern of every module): the
 * head (h1 = the open step's title, « Qui fait quoi » beside it, the trail
 * « Cadrage / Étape » in the top bar), the frieze Démarrer → Brief de
 * cadrage → Plan du projet — each point a link to its page, the viewer's in
 * the selection colour —, then the open step alone, full width, without a
 * card. No journey column and no arrow back: the Cadrage opens from the
 * project's navigation. A locked step stays readable (StepPanel makes it
 * inert).
 */
export async function FramingStepFrame({
  projectId,
  stepKey,
  children,
  ...slots
}: StepSlots & {
  projectId: string;
  stepKey: FramingStepKey;
  children: React.ReactNode;
}) {
  const ctx = await framingJourneyContext(projectId);
  if (!ctx) notFound();
  const { steps } = ctx;
  const step = steps.find((s) => s.key === stepKey);
  if (!step) notFound();
  // Blockers and noted information of the step (sub-lot C6).
  const stepRef: StepRef = { projectId, module: "framing", stepKey };
  const choices = steps.map((s) => ({
    key: stepChoiceKey({ module: "framing", stepKey: s.key }),
    label: s.title,
  }));
  // The day each point was reached, when the project keeps it (a direct
  // start has no day of its own: the stage's moves later overwrite it).
  const approved = ctx.k.briefs.find((b) => b.state === "approved");
  const reached: Record<string, string | null> = {
    start: ctx.call?.reported ? ctx.call.occurredAt : null,
    brief: approved?.decided_at ?? null,
    plan: ctx.plan?.launchedAt ?? null,
  };
  return (
    <JourneyLayout
      frieze={
        <JourneyStepsFrieze
          steps={steps}
          open={stepKey}
          label={t.frieze}
          dates={reached}
        />
      }
      head={
        <>
          <ProjectHeader
            projectId={projectId}
            steps={steps}
            head={step}
            actions={
              <WhoDoesWhatButton
                roles={[
                  {
                    key: "owner",
                    label: t.owner,
                    kind: "exec",
                    holder: ctx.project.ownerName
                      ? { name: ctx.project.ownerName }
                      : null,
                    what: t.roleWhat.owner,
                  },
                  {
                    key: "validator",
                    label: t.validatorRole,
                    kind: "valid",
                    holder: ctx.validator ? { name: ctx.validator.name } : null,
                    what: t.roleWhat.validator,
                  },
                ]}
              />
            }
          />
          <ModuleAttention
            stepRef={stepRef}
            modules={["framing"]}
            steps={choices}
          />
        </>
      }
    >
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
              locked={step.status === "blocked"}
            />
          </>
        }
      >
        {children}
      </StepPanel>
    </JourneyLayout>
  );
}
