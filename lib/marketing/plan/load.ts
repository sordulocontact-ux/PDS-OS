import "server-only";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { fr } from "@/lib/i18n/fr";
import { todayInParis } from "@/lib/insights/dates";
import { marketingJourneys } from "@/lib/journey/marketing";
import { loadMarketingActions } from "@/lib/marketing/actions/load";
import { loadMarketingReleases } from "@/lib/marketing/actions/releases";
import { costOf, type MarketingAction } from "@/lib/marketing/actions/types";
import {
  canEditProject,
  canSeeProjectBudget,
} from "@/lib/projects/edit-access";
import { getProject } from "@/lib/projects/queries";
import { isStageValidated } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";

import { lineState } from "./lines";

const t = fr.marketingActions;

/** The one computation of what is left of the envelope (audit du
 * 03/12/2026: the Stratégie and the Suivi & bilan said two different
 * « reste »): the envelope, less each action's approved quote or else its
 * estimate, less the project's other spends. Null without an envelope. */
export function restOf(
  envelopeCents: number | null,
  actions: MarketingAction[],
  othersCents: number,
): number | null {
  if (envelopeCents === null) return null;
  return (
    envelopeCents -
    actions.filter((a) => !a.cancelled).reduce((sum, a) => sum + costOf(a), 0) -
    othersCents
  );
}

/** Everything the Marketing page shows, for the person looking. */
export async function loadMarketingPlan(projectId: string) {
  const [access, project, actions, journeys, releases] = await Promise.all([
    requireApproved(),
    getProject(projectId),
    loadMarketingActions(projectId),
    marketingJourneys(projectId),
    loadMarketingReleases(projectId),
  ]);
  if (!project) return null;
  const part = (key: string) =>
    journeys.find((j) => j.part?.key === key)?.steps ?? [];
  const validated = isStageValidated(project.stages, "launch_strategy");
  const budgetShown = canSeeProjectBudget(access, project);
  let othersCents = 0;
  if (budgetShown) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("budget_lines")
      .select("id, amount_cents")
      .eq("project_id", projectId);
    const inActions = new Set(actions.flatMap((a) => a.refs.budgetLineIds));
    othersCents = (data ?? [])
      .filter((l) => !inActions.has(l.id))
      .reduce((sum, l) => sum + l.amount_cents, 0);
  }
  return {
    project,
    today: todayInParis(),
    validated,
    // Dates and moves its actions on the Planche once the Stratégie is
    // validated (move_marketing_action, 05/12/2026).
    canMove: validated && canEditProject(access, project),
    actions,
    releases: releases.list.length > 0 ? releases.list : [releases.main],
    // A collective (PDS Mic): one row for the whole project, one per title
    // pushed, and the titles that may be.
    collective: releases.collective,
    titles: releases.titles.filter((title) => !title.abandoned),
    strategy: {
      href: routes.projectMarketingStrategy(projectId),
      state: lineState(part("strategy"), t.lines.validated, t.lines.notStarted),
    },
    creative:
      part("design").length > 0
        ? {
            href: routes.projectMarketingCreative(projectId),
            state: lineState(part("design"), t.lines.creativeDone, ""),
          }
        : null,
    bilan: {
      href: routes.projectMarketingBilan(projectId),
      state:
        part("review").length > 0
          ? lineState(part("review"), t.lines.bilanClosed, "")
          : { text: t.lines.bilanLocked, mine: false },
    },
    budget: budgetShown
      ? {
          envelopeCents: project.budgetCents,
          othersCents,
          restCents: restOf(project.budgetCents, actions, othersCents),
          canAdd: canEditProject(access, project),
        }
      : null,
  };
}

export type MarketingPlan = NonNullable<
  Awaited<ReturnType<typeof loadMarketingPlan>>
>;
