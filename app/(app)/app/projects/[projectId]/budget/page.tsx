import { notFound } from "next/navigation";

import { FormMessage } from "@/components/auth/form-message";
import {
  BreakdownActions,
  ProjectBreakdown,
} from "@/components/budget/breakdown/project-breakdown";
import { breakdownState } from "@/components/budget/breakdown/breakdown-status";
import { ProjectEnvelopeShare } from "@/components/budget/envelope/project-envelope-share";
import { PayList } from "@/components/invoices/pay-list";
import { ProjectHeader } from "@/components/projects/project-header";
import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { loadBreakdown } from "@/lib/budget/breakdown-queries";
import { loadProjectEnvelopeShare } from "@/lib/budget/envelope-queries";
import { loadBudget } from "@/lib/budget/queries";
import { budget as t } from "@/lib/i18n/fr/budget";
import { loadProjectInvoices } from "@/lib/invoices/queries";
import {
  canEditProject,
  canSeeProjectBudget,
} from "@/lib/projects/edit-access";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { allInOrder } from "@/lib/utils/parallel";

export const metadata = { title: t.title };

// The budget of a launched project, cut into categories and lines (Ibé,
// 21/12/2026). Totals are computed by code from the lines; only the owner
// writes, the owner and the direction read (RLS, can_read_project_budget):
// no page for anyone else.
export default async function ProjectBudgetPage({
  params,
}: PageProps<"/app/projects/[projectId]/budget">) {
  const { projectId } = await params;
  const [access, project, { error, lines, levers, deliverables }, cut] =
    await allInOrder([
      requireApproved(),
      requireLaunchedProject(projectId),
      loadBudget(projectId),
      loadBreakdown(projectId),
    ]);
  if (!canSeeProjectBudget(access, project)) notFound();
  // « À payer », for the direction: the invoices received and not paid;
  // the part of its artist's envelope the project takes (BUD 2).
  const [invoices, share] = await Promise.all([
    loadProjectInvoices(projectId, project.ownerPersonId),
    loadProjectEnvelopeShare(projectId),
  ]);

  const isOwner = canEditProject(access, project);

  return (
    // A column, not a grid: a grid track grows to the tab bar's min-content
    // and the page scrolled sideways at 390 px (recette 19/10).
    <div className="flex min-w-0 flex-col gap-6">
      <ProjectHeader
        projectId={projectId}
        facts={[]}
        status={breakdownState(cut.review, lines)}
        actions={
          <BreakdownActions
            projectId={projectId}
            budgetCents={project.budgetCents}
            parts={cut.parts}
            lines={lines}
            review={cut.review}
            isOwner={isOwner}
            canDecide={
              can(access, "validate") &&
              cut.review.submittedBy !== access.personId
            }
          />
        }
      />
      {(error || cut.error) && (
        <FormMessage kind="error">{t.loadError}</FormMessage>
      )}
      <PayList projectId={projectId} view={invoices} />
      <ProjectEnvelopeShare share={share} />
      <ProjectBreakdown
        projectId={projectId}
        budgetCents={project.budgetCents}
        parts={cut.parts}
        lines={lines}
        review={cut.review}
        levers={levers}
        deliverables={deliverables}
        organizationId={access.organizationId}
        isOwner={isOwner}
      />
    </div>
  );
}
