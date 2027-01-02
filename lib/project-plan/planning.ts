import "server-only";

import { can, type Access } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import { todayInParis } from "@/lib/insights/dates";
import { actionName, type ActionType } from "@/lib/marketing/actions/types";
import { loadMarketingPlan } from "@/lib/marketing/plan/load";
import { plancheTypeOf, type PlancheType } from "@/lib/marketing/planche/types";
import { loadProjectDealSchedule } from "@/lib/projects/deal-schedule-queries";
import { trackedCache } from "@/lib/projects/live-deps";
import type { ProjectDetail } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";

import type { Milestone, PlanningLine } from "./milestones";
import {
  briefMilestones,
  distributionMilestones,
} from "./planning-release-sources";
import { dealMilestones, legalMilestones } from "./planning-sources";
import { loadTitleMilestones } from "./planning-titles";

/** A Marketing action as the Marketing page moves it. */
export type PlanningActionMove = {
  ref: {
    kind: "deliverable" | "lever";
    id: string;
  };
  releaseId: string | null;
  offset: number;
  end: number | null;
};

export type PlanningCard = Milestone & {
  // A Marketing action's type; else a milestone.
  type?: PlancheType;
  // A Marketing action opens its own page.
  href?: string;
  action?: PlanningActionMove;
};

export type PlanningData = {
  today: string;
  shootOn: string | null;
  releaseOn: string | null;
  schedule: Awaited<ReturnType<typeof loadProjectDealSchedule>>;
  cards: PlanningCard[];
  // Where each line leads (its name, the panel's button); absent: nowhere
  // the viewer may go.
  lines: Partial<Record<PlanningLine, { href: string; open: PlanningOpen }>>;
};

export type PlanningOpen =
  "deals" | "titles" | "legal" | "master" | "distribution";

async function marketingCards(projectId: string): Promise<PlanningCard[]> {
  const plan = await loadMarketingPlan(projectId);
  // As the Marketing page: nothing before the Stratégie is validated.
  if (!plan?.validated) return [];
  return plan.actions.flatMap((a) => {
    if (a.cancelled || !a.date) return [];
    const ref = a.refs.strategyDeliverableId
      ? { kind: "deliverable" as const, id: a.refs.strategyDeliverableId }
      : a.refs.leverIds.length === 1
        ? { kind: "lever" as const, id: a.refs.leverIds[0] }
        : null;
    const period = a.timing === "period" && a.endDate !== null;
    return [
      {
        key: `action-${a.id}`,
        line: "marketing" as const,
        kind: "action",
        type: plancheTypeOf(a.type as ActionType),
        name: actionName(a),
        timing: a.timing,
        day: a.date,
        end: period ? a.endDate : null,
        count: null,
        finished: a.done,
        people: [],
        href: routes.projectMarketingAction(projectId, a.id),
        action:
          plan.canMove &&
          !a.done &&
          ref &&
          a.offsetDays !== null &&
          a.release.date
            ? {
                ref,
                releaseId: plan.collective ? a.releaseRowId : a.release.id,
                offset: a.offsetDays,
                end: a.endOffsetDays,
              }
            : undefined,
      },
    ];
  });
}

/**
 * Everything the project's Planning draws: only dates the base holds or the
 * code computes from them (the shoot's S-3 and S-1), read with the viewer's
 * session, so that what RLS hides is not drawn.
 */
export const loadPlanning = trackedCache(
  async (project: ProjectDetail, access: Access): Promise<PlanningData> => {
    const supabase = await createClient();
    const [schedule, brief, next] = await Promise.all([
      loadProjectDealSchedule(project.id),
      supabase
        .from("master_briefs")
        .select("mix_v1_due, mix_final_due, mastering_due, master_final_due")
        .eq("project_id", project.id)
        .maybeSingle(),
      supabase.rpc("next_release_date", { p_project_id: project.id }),
    ]);
    if (brief.error) console.error("planning brief:", brief.error.message);
    if (next.error) console.error("planning release:", next.error.message);
    // The shoot and its S-1 are the PDS MIC's (a collective).
    const dates = project.collective ? (schedule?.schedule ?? null) : null;
    const legalCards = legalMilestones(supabase, project.id, !dates);
    // The fiches' date is the Juridique's first one.
    const ficheDue = legalCards.then(
      (cards) =>
        cards
          .filter((c) => c.kind === "fiches")
          .map((c) => c.day)
          .sort()[0] ?? null,
    );
    const groups = await Promise.all([
      project.collective
        ? loadTitleMilestones(
            project,
            access,
            dates,
            brief.data?.master_final_due ?? null,
            ficheDue,
          )
        : [],
      dealMilestones(supabase, project.id, !dates),
      // A collective counts its fiches on its guests, above.
      legalCards.then((cards) =>
        cards.filter((c) => !project.collective || c.kind !== "fiches"),
      ),
      briefMilestones(brief.data, !project.collective),
      marketingCards(project.id),
      distributionMilestones(supabase, project.id),
    ]);
    const legal = can(access, "manage_legal")
      ? { href: routes.projectLegal(project.id), open: "legal" as const }
      : undefined;
    const titles = project.collective
      ? { href: routes.projectTitles(project.id), open: "titles" as const }
      : undefined;
    return {
      today: todayInParis(),
      shootOn: dates?.shootOn ?? null,
      releaseOn: next.data ?? null,
      schedule: project.collective ? schedule : null,
      cards: groups.flat(),
      lines: {
        deals: { href: routes.deals, open: "deals" },
        contracts: legal ?? titles,
        sacem: legal,
        master: { href: routes.projectMaster(project.id), open: "master" },
        marketing: undefined,
        distribution: {
          href: routes.projectRelease(project.id),
          open: "distribution",
        },
      },
    };
  },
);
