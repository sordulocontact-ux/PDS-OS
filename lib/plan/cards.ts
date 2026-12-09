// The Plan du projet as cards (proto « cadrage-simple.html » v2, Sacha
// 04/12/2026): one card per workflow on the fil conducteur, the Marketing's
// five parts (Stratégie, Conception, Production, Activations, Suivi &
// bilan) as ONE card « Marketing », which starts with the Stratégie. A date
// only where the plan holds one that matters: the master final, on the
// Master's card (the release closes the line). The items stay one per
// workflow in base (launch_project_plan): this is how they read.
// Client-safe.

import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import { planCards as planCardsText } from "@/lib/i18n/fr/plan-steps";
import {
  MARKETING_PARTS,
  type PlanColumn,
  type PlanWorkflow,
} from "@/lib/plan/propose";

type Item = {
  // ProposedItem.key, or a launched item's id.
  key: string;
  column: PlanColumn;
  workflow: PlanWorkflow | null;
  title: string;
  ownerPersonId: string | null;
  dueDate: string | null;
};

export type PlanCard<T extends Item = Item> = {
  key: string;
  title: string;
  // « Commence par la Stratégie » for the Marketing.
  sub: string | null;
  column: PlanColumn;
  // The card's pilot: the Marketing's is the Stratégie's.
  ownerPersonId: string | null;
  // « Master final le … », only on the Master's card.
  dueDate: string | null;
  // The plan's items the card stands for (its first one leads).
  items: T[];
};

const isMarketing = (w: PlanWorkflow | null) =>
  w !== null && MARKETING_PARTS.includes(w);

/** The cards of a plan, in the items' order; the Marketing where its
 * Stratégie (or its first part) stands. */
export function planCards<T extends Item>(items: T[]): PlanCard<T>[] {
  const t = planCardsText;
  const marketing = items.filter((i) => isMarketing(i.workflow));
  const lead =
    marketing.find((i) => i.workflow === "strategy") ?? marketing[0] ?? null;
  return items.flatMap((item): PlanCard<T>[] => {
    if (isMarketing(item.workflow)) {
      if (item !== lead) return [];
      return [
        {
          key: "marketing",
          title: t.marketing,
          sub: lead.workflow === "strategy" ? t.marketingSub : null,
          column: lead.column,
          ownerPersonId: lead.ownerPersonId,
          dueDate: null,
          items: marketing,
        },
      ];
    }
    return [
      {
        key: item.key,
        title:
          item.workflow !== null
            ? framingIntel.plan.workflows[item.workflow]
            : item.title,
        sub: null,
        column: item.column,
        ownerPersonId: item.ownerPersonId,
        dueDate: item.workflow === "master" ? item.dueDate : null,
        items: [item],
      },
    ];
  });
}

type Status = "not_started" | "in_progress" | "waiting" | "blocked" | "done";

/** The state of a card that stands for several workflows (the Marketing):
 * done once all are, blocked if one is, in progress once one has begun. */
export function cardStatus(statuses: Array<Status | null>): Status | null {
  const known = statuses.filter((s): s is Status => s !== null);
  if (known.length === 0) return null;
  if (known.length === 1) return known[0];
  if (known.every((s) => s === "done")) return "done";
  if (known.includes("blocked")) return "blocked";
  if (known.some((s) => s !== "not_started")) return "in_progress";
  return "not_started";
}
