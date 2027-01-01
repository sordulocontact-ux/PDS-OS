"use client";

import { ActionsForm } from "@/components/projects/release-plans/actions-form";
import { IntentForm } from "@/components/projects/release-plans/intent-form";
import { MoodboardSection } from "@/components/projects/release-plans/moodboard-section";
import { PhasesForm } from "@/components/projects/release-plans/phases-form";
import { PlanDraftProvider } from "@/components/projects/release-plans/plan-draft";
import { PlanRead } from "@/components/projects/release-plans/plan-read";
import { StatusHead } from "@/components/projects/release-plans/plan-status-head";
import { ReleaseForm } from "@/components/projects/release-plans/release-form";
import { TimelineSection } from "@/components/projects/release-plans/timeline-section";
import { VersionsSection } from "@/components/projects/release-plans/versions-section";
import type { PlanCopySource } from "@/lib/projects/title-plan/copy";
import type { TitlePlanDetail } from "@/lib/projects/title-plan/queries";

/**
 * A title's Plan de sortie in the app (lot 14): its statuses, then what the
 * document will say as a form in sight, every control saved as it is filled
 * (Sacha, 01/01/2027, proto « Plan de sortie d'un titre », replacing a modal
 * per part and per action) — release, intention, phases, actions, timeline,
 * moodboard — and its versions with their links. An archived plan, or anyone
 * but the project's owner, reads the same parts.
 */
export function TitlePlanView({
  projectId,
  organizationId,
  plan,
  sources,
}: {
  projectId: string;
  organizationId: string | null;
  plan: TitlePlanDetail;
  // The other titles' plans, for « Reprendre d'un autre titre ».
  sources: PlanCopySource[];
}) {
  const editable = plan.canEdit && plan.status !== "archived";
  return (
    <div className="flex flex-col gap-6">
      <StatusHead plan={plan} projectId={projectId} />
      <PlanDraftProvider projectId={projectId} plan={plan}>
        <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-8">
          {editable ? (
            <>
              <ReleaseForm sources={sources} />
              <IntentForm />
              <PhasesForm />
              <ActionsForm />
            </>
          ) : (
            <PlanRead plan={plan} />
          )}
          <TimelineSection editable={editable} />
          <MoodboardSection
            editable={editable}
            organizationId={organizationId}
          />
          <VersionsSection projectId={projectId} plan={plan} />
        </div>
      </PlanDraftProvider>
    </div>
  );
}
