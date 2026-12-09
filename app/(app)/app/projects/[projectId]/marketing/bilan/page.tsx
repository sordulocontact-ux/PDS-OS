import { ReviewBilanBody } from "@/components/marketing/review/steps/bilan-page";
import { ReviewClosureBody } from "@/components/marketing/review/steps/closure-page";
import { ReviewReservesBody } from "@/components/marketing/review/steps/reserves-page";
import { StrategyFollowUpBody } from "@/components/strategy/steps/follow-up-page";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import { bilanPointOf } from "@/lib/marketing/plan/bilan-steps";
import { reviewJourneyContext } from "@/lib/marketing/review/context";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { entryStep } from "@/lib/journey/landing";

export const metadata = { title: marketingActions.page.bilan };

/**
 * The Bilan of the Marketing (ticket d'Ibé « Bilan, validation et clôture du
 * Marketing »), below the rétroplanning: Suivi → Bilan provisoire →
 * Réserves → Clôture, one point at a time (`?etape=`); without it, the
 * step that waits for the viewer, else the one in progress.
 */
export default async function MarketingBilanPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/marketing/bilan">) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  await requireLaunchedProject(projectId);
  const asked = bilanPointOf(query.etape);
  const ctx = await reviewJourneyContext(projectId);
  const open = ctx.steps.find(
    (s) => s.actor?.viewer || s.status === "current" || s.status === "waiting",
  );
  const point =
    asked ?? (open ? entryStep(ctx.steps)?.key : "suivi") ?? "suivi";
  const props = {
    params: Promise.resolve({ projectId }),
    searchParams: Promise.resolve(query),
  };
  if (point === "bilan") return <ReviewBilanBody {...props} />;
  if (point === "reserves") return <ReviewReservesBody {...props} />;
  if (point === "closure") return <ReviewClosureBody {...props} />;
  return <StrategyFollowUpBody {...props} />;
}
