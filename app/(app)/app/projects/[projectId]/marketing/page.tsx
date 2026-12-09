import { notFound } from "next/navigation";

import { MarketingPlanView } from "@/components/marketing/plan/marketing-plan-view";
import { ProjectHeader } from "@/components/projects/project-header";
import { PageAsideHost } from "@/components/shell/page-aside";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import { loadMarketingPlan } from "@/lib/marketing/plan/load";
import { boardViewOf } from "@/lib/ui/planche/view";
import { requireLaunchedProject } from "@/lib/projects/queries";

export const metadata = { title: marketingActions.title };

/** The Marketing of a project, one page (proto marketing-action.html,
 * Sacha 03/12/2026): docs/VISION-UX.md § 3, « Le Marketing par action ». */
export default async function MarketingPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/marketing">) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  await requireLaunchedProject(projectId);
  const plan = await loadMarketingPlan(projectId);
  if (!plan) notFound();
  // The page narrows for the panel of a card its owner opens (PageAside).
  return (
    <div className="flex min-w-0 items-start gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <ProjectHeader projectId={projectId} title={marketingActions.title} />
        <MarketingPlanView plan={plan} view={boardViewOf(query.vue)} />
      </div>
      <PageAsideHost />
    </div>
  );
}
