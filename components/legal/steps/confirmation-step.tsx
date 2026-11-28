import { ConfirmationView } from "@/components/legal/confirmation/confirmation-view";
import { LegalStepFrame } from "@/components/legal/legal-step-frame";
import { can } from "@/lib/auth/access";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { previewByTitle } from "@/lib/legal/confirmation/synthesis";
import { latestRequestOf } from "@/lib/legal/contracts/template-requests";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { planDueDates } from "@/lib/legal/plan/due-dates";
import { proposeLegalPlan } from "@/lib/legal/plan/queries";
import { todayInParis } from "@/lib/insights/dates";

const fr = { legalDemarches };

/** Confirmation: the dossier by title, written by the code, confirmed by a
 * person (PDS MIC 3, 04 et 05). */
export async function ConfirmationStep({ projectId }: { projectId: string }) {
  const {
    project,
    access,
    confirmation,
    steps,
    intake,
    agreements,
    clearances,
    templateRequests,
    direction,
  } = await legalJourneyContext(projectId);
  // JUR-06: before confirming, the actions the plan will hold, each named,
  // with who answers for it (the project's owner until changed) and by when.
  const proposal =
    confirmation.status !== "confirmed" && confirmation.openQuestions === 0
      ? await proposeLegalPlan(project, access)
      : [];
  const dues = planDueDates(proposal, project.dueDate, todayInParis());
  const owner = project.ownerName ?? null;
  const preview = previewByTitle(
    proposal.map((item) => ({
      ...item,
      responsibleName: owner,
      dueOn: dues.get(item.key) ?? null,
    })),
    confirmation.titles,
  );
  // The templates asked of the direction, by person (as the Plan's
  // « Contrats des intervenants »).
  const requests = Object.fromEntries(
    [...latestRequestOf(templateRequests)].map(([key, r]) => [
      key,
      { name: r.name, pending: r.status === "draft", refusal: r.refusal },
    ]),
  );
  return (
    <LegalStepFrame projectId={projectId} stepKey="confirmation">
      <ConfirmationView
        projectId={projectId}
        confirmation={confirmation}
        step={steps.find((s) => s.key === "confirmation")}
        canAct={can(access, "manage_legal")}
        decide={{
          projectId,
          agreements: agreements.rows,
          organizationId: clearances.organizationId,
          requests,
          direction: direction ?? fr.legalDemarches.direction,
        }}
        preview={preview}
        questions={intake.questions}
        notAsked={intake.notAsked}
      />
    </LegalStepFrame>
  );
}
