import type { ProjectStepProps } from "@/lib/marketing/plan/page-props";
import { ClosureStep } from "@/components/marketing/review/journey/closure-step";
import { ReviewStepFrame } from "@/components/marketing/review/journey/review-step-frame";
import { reviewJourneyContext } from "@/lib/marketing/review/context";

/**
 * Marketing › Suivi & bilan › Clôture du Marketing (proto `bi3`): asked by
 * the responsible, decided by the direction, reopened with a reason. The
 * whole project's closing is apart (/closure, from the Vue d'ensemble).
 */
export async function ReviewClosureBody({
  params,
  searchParams,
}: ProjectStepProps) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  const ctx = await reviewJourneyContext(projectId);
  return (
    <ReviewStepFrame projectId={projectId} stepKey="closure" query={query}>
      <ClosureStep ctx={ctx} />
    </ReviewStepFrame>
  );
}
