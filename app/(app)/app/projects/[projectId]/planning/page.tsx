import { IconCalendarDays } from "nucleo-sharp-essential";

import { ProjectPlanning } from "@/components/project-plan/project-planning";
import { ProjectHeader } from "@/components/projects/project-header";
import { EmptyState } from "@/components/shell/empty-state";
import { requireApproved } from "@/lib/auth/dal";
import { projectPlanning } from "@/lib/i18n/fr/project-planning";
import { loadPlanning } from "@/lib/project-plan/planning";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { boardViewOf } from "@/lib/ui/planche/view";
import { allInOrder } from "@/lib/utils/parallel";

const t = projectPlanning;

export const metadata = { title: t.title };

// Everything dated in the project, one line per subject: only real dates,
// grouped, counted and said late by the code (lib/project-plan/planning.ts).
export default async function ProjectPlanningPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/planning">) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  const [access, project] = await allInOrder([
    requireApproved(),
    requireLaunchedProject(projectId),
  ]);
  const data = await loadPlanning(project, access);
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <ProjectHeader projectId={projectId} title={t.title} />
      {data.cards.length === 0 ? (
        <EmptyState icon={IconCalendarDays} title={t.emptyTitle} />
      ) : (
        <ProjectPlanning
          projectId={projectId}
          data={data}
          view={boardViewOf(query.vue)}
        />
      )}
    </div>
  );
}
