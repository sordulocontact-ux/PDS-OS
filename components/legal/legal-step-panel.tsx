import {
  StepBlockers,
  StepToolsBlock,
} from "@/components/shell/module/step-tools-block";
import {
  StepPanel,
  type StepSlots,
} from "@/components/shell/journey/step-panel";
import { legalJourney } from "@/lib/i18n/fr/legal-journey";
import { isLocked, type JourneyStep } from "@/lib/ui/journey";
import { stepChoiceKey, type StepRef } from "@/lib/step-tools/model";

const fr = { legalJourney };

/** The Juridique's steps to choose from when a note or a blocker is
 * written (« Noter une information », « Signaler un blocage »). */
export const legalStepChoices = (steps: JourneyStep[]) =>
  steps.map((s) => ({
    key: stepChoiceKey({ module: "legal", stepKey: s.key }),
    label: s.title,
  }));

/**
 * One step of the Juridique, its content in its slots (StepPanel): « En
 * attente de … », « Se débloque après : … », the viewer's gesture first
 * (« À vous », JUR-08: the content is its lead unless the page gives its
 * own), the reported blockers, the noted informations and the tools. Shared
 * by the journey's frame (a simple project) and a collective's frieze,
 * where it is the open point or the open line.
 *
 * `shown`: the step as its journey shows it (a son's, `?titre=` in its
 * links); `steps`: the Juridique's whole journey, which the tools and
 * Travail know; `spine`: the steps its prerequisites are read among when
 * the journey does not hold it (a son's own step).
 */
export function LegalStepPanel({
  projectId,
  shown,
  steps,
  spine,
  withTools = true,
  children,
  ...slots
}: StepSlots & {
  projectId: string;
  shown: JourneyStep;
  steps: JourneyStep[];
  spine: JourneyStep[];
  // False in a line of a collective's point: « Signaler un blocage » and
  // « Noter une information » are once at the point's foot (LegalSonFrame).
  withTools?: boolean;
  children: React.ReactNode;
}) {
  const own = steps.find((s) => s.key === shown.key);
  const asLead =
    slots.lead === undefined &&
    Boolean(shown.actor?.viewer) &&
    !isLocked(shown.status);
  const stepRef: StepRef = { projectId, module: "legal", stepKey: shown.key };
  const choices = legalStepChoices(steps);
  return (
    <StepPanel
      // In a title's journey, its shortcuts keep the title (`?titre=`).
      step={own ? { ...own, external: shown.external } : shown}
      steps={own ? steps : spine}
      blockedLabel={fr.legalJourney.blocked}
      {...slots}
      {...(asLead && { lead: children })}
      // Outside the inert content of a locked step (StepPanel).
      blockers={
        <>
          {slots.blockers}
          {own && <StepBlockers stepRef={stepRef} steps={choices} />}
        </>
      }
      notes={
        <>
          {slots.notes}
          {own && withTools && (
            <StepToolsBlock
              stepRef={stepRef}
              steps={choices}
              locked={isLocked(shown.status) || shown.status === "obsolete"}
            />
          )}
        </>
      }
    >
      {!asLead && children}
    </StepPanel>
  );
}
