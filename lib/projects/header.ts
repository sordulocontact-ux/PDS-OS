import "server-only";

import { trackedCache } from "@/lib/projects/live-deps";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { fr } from "@/lib/i18n/fr";
import {
  canEditProject,
  canSeeProjectBudget,
} from "@/lib/projects/edit-access";
import { isReleaseDated } from "@/lib/projects/labels";
import { getProject } from "@/lib/projects/queries";
import { distributionSteps } from "@/lib/ui/distribution-steps";
import { masterSteps } from "@/lib/ui/master-steps";
import type { ModuleFact } from "@/lib/ui/module-frame";
import type { SubModuleStep } from "@/lib/ui/project-sections";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";
import { allInOrder } from "@/lib/utils/parallel";
import { loadWorkflowStates } from "@/lib/workflow-status/load";

export type ProjectHeaderData = {
  projectId: string;
  projectTitle: string;
  // What projectSections needs to list this viewer's sections.
  sections: {
    legal: boolean;
    budget: boolean;
    workflows?: string[];
    collective: boolean;
  };
  // The Marketing's sub-modules (pills), checked from the project's stages.
  subModules: SubModuleStep[];
  // The project's own facts (proto « Projet complet »): « Néons · Mona Lys ·
  // Single », Budget, Responsable, Sortie. A module adds or replaces them.
  facts: ModuleFact[];
  // The steps of the Master and the Distribution, which lost their chevrons
  // (C0): the open one ends the trail until their journey does.
  steps: Array<{ href: string; title: string }>;
  // « Ajouter une dépense » on the Marketing's pages (MKT-S1-15).
  canAddExpense: boolean;
};

/**
 * Everything the head of a launched project's page needs (ModuleHeader
 * through components/projects/project-header.tsx), read once per request:
 * the project, its workflows' states and the viewer's access are already
 * cached and shared with the layout and the overview.
 */
export const projectHeaderData = trackedCache(
  async (projectId: string): Promise<ProjectHeaderData | null> => {
    const [access, project] = await allInOrder([
      requireApproved(),
      getProject(projectId),
    ]);
    if (!project) return null;
    const flows = await loadWorkflowStates(project.id);
    const budget = canSeeProjectBudget(access, project);
    const t = fr.moduleFrame.facts;
    const release = flows?.details.releaseDate ?? project.dueDate;
    const facts: ModuleFact[] = [
      {
        key: "project",
        value: [project.title, project.artistName].filter(Boolean).join(" · "),
      },
    ];
    if (budget && project.budgetCents !== null)
      facts.push({
        key: "budget",
        label: t.budget,
        value: formatAmount(project.budgetCents),
      });
    if (project.ownerName)
      facts.push({ key: "owner", label: t.owner, value: project.ownerName });
    if (release)
      facts.push({
        key: "release",
        label: isReleaseDated(project) ? t.release : fr.shell.projectDate.other,
        value: formatDay(release),
      });
    return {
      projectId: project.id,
      projectTitle: project.title,
      sections: {
        legal: can(access, "manage_legal"),
        budget,
        workflows: flows?.workflows,
        collective: project.collective,
      },
      // No pills under the Marketing any more: one page, then one page per
      // object (Marketing par action, 03/12/2026).
      subModules: [],
      facts,
      steps: [...masterSteps(project.id), ...distributionSteps(project.id)].map(
        (step) => ({ href: step.href, title: step.label }),
      ),
      canAddExpense: budget && canEditProject(access, project),
    };
  },
);
