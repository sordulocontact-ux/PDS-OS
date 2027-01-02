import { IconLock } from "nucleo-sharp-essential";

import type { BoardItem, BoardLane } from "@/components/ui/planche/model";
import { routes } from "@/lib/auth/redirects";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import { actionState } from "@/lib/marketing/actions/href";
import type { MarketingPlan } from "@/lib/marketing/plan/load";
import { plancheTypeOf } from "@/lib/marketing/planche/types";
import type { BoardView } from "@/lib/ui/planche/view";

import { BudgetBlock } from "./budget-block";
import { MarketingPlanche, type ActionRef } from "./marketing-planche";
import { PlanLine } from "./plan-line";

const t = marketingActions;
const laneKey = (id: string | null) => id ?? "project";
const titleKey = (id: string) => `title:${id}`;

/** The rows of the Planche: the releases, then in a collective one row per
 * title pushed, in the titles' order (no day: it is the show's). */
function lanesOf(plan: MarketingPlan): BoardLane[] {
  const pushed = new Map(
    plan.actions.flatMap((a) =>
      a.title ? [[a.title.id, { title: a.title, date: a.release.date }]] : [],
    ),
  );
  return [
    ...plan.releases.map((r) => ({
      key: laneKey(r.id),
      name: r.name,
      date: r.date,
    })),
    ...[...pushed.values()]
      .sort((a, b) => a.title.position - b.title.position)
      .map(({ title, date }) => ({
        key: titleKey(title.id),
        name: title.artist ? `${title.name} · ${title.artist}` : title.name,
        date,
        hideDate: true,
      })),
  ];
}

/** A card's identity: the piece the action is read from, and its id (an
 * action is a Brief line, a Conception deliverable, a lever or an
 * activation: their ids live in different tables). */
const actionKey = (a: MarketingPlan["actions"][number]) =>
  `${
    a.refs.strategyDeliverableId
      ? "deliverable"
      : a.refs.designDeliverableId
        ? "design"
        : a.refs.leverIds.length > 0
          ? "lever"
          : "activation"
  }-${a.id}`;

/**
 * The Marketing page (proto marketing-action.html, mktPage): the Stratégie
 * in one line, then the rétroplanning to follow on the Planche (Sacha
 * 04/12/2026: « tu ne mets pas le rétroplanning en frise ? »), the same board
 * as the Brief's — one lane per release, J-n, the scale, « À dater » —, each
 * card saying where its action stands (late in red) and opening its page,
 * its sort by its shape (échéance, lancement, période), « Aujourd'hui » in
 * each lane, the actions done at their place with a tick (no « Terminées »
 * block any more); the Budget in one line, the Bilan.
 */
export function MarketingPlanView({
  plan,
  view = null,
}: {
  plan: MarketingPlan;
  // « Planning » or « Liste » asked in the address (?vue=).
  view?: BoardView | null;
}) {
  const { project, today, actions } = plan;
  const lanes = lanesOf(plan);
  const items: BoardItem[] = actions.map((a) => ({
    key: actionKey(a),
    name: a.name,
    type: plancheTypeOf(a.type),
    lane: a.title ? titleKey(a.title.id) : laneKey(a.release.id),
    offset: a.offsetDays,
    // Its sort by its shape, a period to its end (12/12/2026).
    timing: a.timing,
    end: a.endOffsetDays,
    // Moved by the owner once validated (MarketingPlanche), else read.
    movable: false,
    href: routes.projectMarketingAction(project.id, a.id),
    state: actionState(a, today),
    done: a.done,
  }));
  // What a move writes: the Brief's deliverable, else its one lever
  // (move_marketing_action); nothing for an activation alone.
  const refs: Record<string, ActionRef | null> = Object.fromEntries(
    actions.map((a) => {
      const ref = a.refs.strategyDeliverableId
        ? { kind: "deliverable" as const, id: a.refs.strategyDeliverableId }
        : a.refs.leverIds.length === 1
          ? { kind: "lever" as const, id: a.refs.leverIds[0] }
          : null;
      // A collective's card stays in its row: moved, it keeps its release.
      return [
        actionKey(a),
        ref && plan.collective ? { ...ref, releaseId: a.releaseRowId } : ref,
      ];
    }),
  );
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <PlanLine
        title={t.page.strategy}
        state={plan.strategy.state}
        href={plan.strategy.href}
      />
      {plan.creative && (
        <PlanLine
          title={t.page.creative}
          state={plan.creative.state}
          href={plan.creative.href}
        />
      )}
      {!plan.validated ? (
        <div className="flex items-center gap-2 rounded-xl border border-[color:var(--border-hairline)] bg-card px-4 py-3 text-[color:var(--text-secondary)]">
          <IconLock aria-hidden className="size-3.5 shrink-0" />
          <span>{t.page.locked}</span>
        </div>
      ) : (
        <div className="py-3">
          <MarketingPlanche
            projectId={project.id}
            lanes={lanes}
            items={items}
            refs={refs}
            today={today}
            view={view}
            canMove={plan.canMove}
            collective={plan.collective}
            titles={plan.titles}
          />
        </div>
      )}
      {plan.budget && (
        <BudgetBlock
          projectId={project.id}
          budget={plan.budget}
          actions={actions}
          releases={plan.releases}
        />
      )}
      <PlanLine
        title={t.page.bilan}
        state={plan.bilan.state}
        href={plan.bilan.href}
      />
    </div>
  );
}
