import type { ProjectStepProps } from "@/lib/marketing/plan/page-props";
import { BilanStep } from "@/components/marketing/review/journey/bilan-step";
import { ReviewStepFrame } from "@/components/marketing/review/journey/review-step-frame";
import { reviewJourneyContext } from "@/lib/marketing/review/context";

/** Marketing › Suivi & bilan › Bilan provisoire (proto `bi1`). */
export async function ReviewBilanBody({
  params,
  searchParams,
}: ProjectStepProps) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  const ctx = await reviewJourneyContext(projectId);
  return (
    <ReviewStepFrame projectId={projectId} stepKey="bilan" query={query}>
      <BilanStep ctx={ctx} />
    </ReviewStepFrame>
  );
}
