import { notFound } from "next/navigation";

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
import { WhoDoesWhatButton } from "@/components/shell/module/who-does-what-button";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import { strategyJourney } from "@/lib/i18n/fr/strategy-journey";
import { strategyFrieze } from "@/lib/marketing/strategy/data";
import type { StrategyStepKey } from "@/lib/strategy/journey";
import { strategyStepData } from "@/lib/strategy/step-data";
import { stepChoiceKey, type StepRef } from "@/lib/step-tools/model";

const fr = { strategyJourney };

const t = fr.strategyJourney;

/**
 * The frame of a Stratégie step (docs/VISION-UX.md § 4, JourneyLayout): the
 * journey on the left, on its right the head (trail « Projet › Marketing ›
 * Stratégie › Étape », the Marketing's pills, h1 = the step's title, its
 * why, « Qui fait quoi ») then the step's content. A locked step stays
 * readable (StepPanel makes it inert).
 *
 * `page`: a page reached from the step without being one of its own (the
 * Plan de sortie, the Dossier de presse, the Suivi, under « Stratégie
 * validée »): the journey keeps the step open, the page's title and line
 * replace the step's, the arrow before the title leads back to the step,
 * and the trail ends « Step › Page ».
 */
export async function StrategyStepFrame({
  projectId,
  stepKey,
  page,
  children,
  ...slots
}: StepSlots & {
  projectId: string;
  stepKey: StrategyStepKey;
  page?: { title: string; why?: string };
  children: React.ReactNode;
}) {
  const ctx = await strategyStepData(projectId);
  if (!ctx) notFound();
  const { steps, validators, project } = ctx;
  // The Stratégie in two points (Marketing par action, 03/12/2026): the
  // old steps fold into « Démarrer » and « Brief de sortie ».
  const frieze = strategyFrieze(projectId, ctx);
  const point = stepKey === "start" ? "start" : "brief";
  const step = frieze.find((s) => s.key === point);
  if (!step) notFound();
  const stepRef: StepRef = { projectId, module: "strategy", stepKey };
  const choices = steps.map((s) => ({
    key: stepChoiceKey({ module: "strategy", stepKey: s.key }),
    label: s.title,
  }));
  const shown = page
    ? { ...step, title: page.title, why: page.why ?? "", due: null }
    : step;
  return (
    <ObjectPage
      projectId={projectId}
      title={marketingStrategy.title}
      // A page reached from a step: the arrow goes up one level, to the step.
      back={
        page && {
          href: step.href,
          label: marketingStrategy.back,
        }
      }
      frieze={
        <JourneyFrieze
          steps={frieze}
          open={point}
          label={marketingStrategy.frieze}
        />
      }
      actions={
        <WhoDoesWhatButton
          roles={[
            {
              key: "owner",
              label: t.owner,
              kind: "exec",
              holder: project.ownerName ? { name: project.ownerName } : null,
              what: t.roleWhat.owner,
            },
            ...validators.map((v) => ({
              key: `validator-${v.personId}`,
              label: v.role === "direction" ? t.direction : t.creative,
              kind: "valid" as const,
              holder: { name: v.name },
              what:
                v.role === "direction"
                  ? t.roleWhat.direction
                  : t.roleWhat.creative,
            })),
          ]}
        />
      }
    >
      <ModuleAttention
        stepRef={stepRef}
        modules={["strategy"]}
        steps={choices}
      />
      <StepPanel
        step={shown}
        steps={frieze}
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
    </ObjectPage>
  );
}
