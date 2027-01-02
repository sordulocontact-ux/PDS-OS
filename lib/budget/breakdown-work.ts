import "server-only";

import { can, type Access } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";
import { budget } from "@/lib/i18n/fr/budget";
import type { ProjectAction } from "@/lib/journey/types";
import { createClient } from "@/lib/supabase/server";

/**
 * What the breakdown of a project's budget asks of the viewer, listed with
 * the journeys' actions (Travail, Validations, the navigation's count): the
 * direction decides a breakdown sent, the owner changes what was asked. It
 * is no workflow: its action only, never a journey.
 */
export async function budgetActionsOf(
  access: Access,
  project: { id: string; ownerPersonId: string | null },
): Promise<ProjectAction[]> {
  const me = access.personId;
  const owner = me !== null && project.ownerPersonId === me;
  const decides = can(access, "validate");
  if (!owner && !decides) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("project_budget_breakdowns")
    .select("status, submitted_by")
    .eq("project_id", project.id)
    .in("status", ["submitted", "changes"])
    .maybeSingle();
  if (error) console.error("budgetActionsOf:", error.message);
  if (!data) return [];
  const validate =
    data.status === "submitted" && decides && data.submitted_by !== me;
  const rework = data.status === "changes" && owner;
  if (!validate && !rework) return [];
  const t = budgetBreakdown.work;
  return [
    {
      module: "budget",
      place: budget.title,
      step: {
        key: "budget-breakdown",
        href: routes.projectBudget(project.id),
        title: t.step,
        why: validate ? t.why : t.whyRework,
        status: validate ? "current" : "rework",
        owner: null,
        validator: null,
        prereq: [],
        next: [],
        summary: null,
        actor: {
          name: "",
          viewer: true,
          viaLink: false,
          todo: validate ? t.validate : t.rework,
          kind: validate ? "validate" : "do",
        },
      },
    },
  ];
}
