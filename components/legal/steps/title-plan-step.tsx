import { notFound, redirect } from "next/navigation";

import { LegalStepFrame } from "@/components/legal/legal-step-frame";
import { TitlePlanAuto } from "@/components/legal/steps/title-plan-auto";
import { routes } from "@/lib/auth/redirects";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { scopeEntryHref } from "@/lib/legal/points";
import { legalProjectTitles } from "@/lib/legal/title-contracts";
import { legalTitleLayout } from "@/lib/legal/title-layout";
import { legalTitlePlanKey } from "@/lib/ui/legal-steps";

/**
 * The split and SACEM of a collective's title that the plan launched before
 * it does not hold yet. They are added without a gesture: as the owner saves
 * the title's credits (addPlanItemsForTitle), else as they open this
 * address, which then gives way to the title's next step.
 */
export async function TitlePlanStep({
  projectId,
  titleId,
}: {
  projectId: string;
  titleId: string;
}) {
  const [ctx, layout, titles] = await Promise.all([
    legalJourneyContext(projectId),
    legalTitleLayout(projectId),
    legalProjectTitles(projectId),
  ]);
  if (!layout || !layout.titleIds.includes(titleId)) notFound();
  const key = legalTitlePlanKey(titleId);
  const scope = layout.scopes.find((s) => s.titleId === titleId);
  const step = scope?.steps.find((s) => s.key === key);
  if (!scope || !step || ctx.tracking.state !== "tracking") {
    const first = scope && scopeEntryHref(layout, scope);
    redirect(first || routes.projectLegal(projectId));
  }
  const masterId = titles.find((title) => title.id === titleId)?.master?.id;
  return (
    <LegalStepFrame projectId={projectId} stepKey={key} titre={titleId}>
      {step.actor?.viewer && masterId && (
        <TitlePlanAuto projectId={projectId} masterId={masterId} />
      )}
    </LegalStepFrame>
  );
}
