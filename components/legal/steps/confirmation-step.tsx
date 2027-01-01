import { Suspense } from "react";

import { TemplateRequestCard } from "@/components/legal/contracts/template-request-card";
import { LegalStepFrame } from "@/components/legal/legal-step-frame";
import { SonsConfirmationLoaded } from "@/components/legal/sons/sons-loaded";
import { SonsLoading } from "@/components/legal/sons/sons-loading";
import { legalJourneyContext } from "@/lib/legal/journey-context";

/** Confirmation: a line per person of each son or title, only the
 * exceptions to choose, in the menu on their line, the plan generated with
 * it (proto « Confirmer le dossier », 01/01/2027), on a form's width. A project of its own's
 * direction decides here the templates asked from its contracts (formerly
 * in its Plan d'action), once confirmed. */
export async function ConfirmationStep({ projectId }: { projectId: string }) {
  const { project, clearances, templateRequests } =
    await legalJourneyContext(projectId);
  const toDecide =
    !project.collective && clearances.canValidate
      ? templateRequests.filter((r) => r.status === "draft")
      : [];
  return (
    <LegalStepFrame projectId={projectId} stepKey="confirmation">
      <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-8">
        {toDecide.map((request) => (
          <TemplateRequestCard
            key={request.id}
            projectId={projectId}
            request={request}
          />
        ))}
        <Suspense fallback={<SonsLoading />}>
          <SonsConfirmationLoaded projectId={projectId} />
        </Suspense>
      </div>
    </LegalStepFrame>
  );
}
