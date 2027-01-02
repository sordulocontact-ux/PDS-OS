// The actions of a project, composed from what already exists (proto
// marketing-action.html; docs/ARCHITECTURE.md § Marketing par action):
// - a content: a line of the Brief (strategy_deliverables), its Conception
//   deliverable and Fiche, its production, its activation;
// - a Conception deliverable added there and not handed yet: a content too;
// - a lever with no deliverable: a campaign (pitch, presse, influence), or a
//   content still without its deliverable (a « Clip » lever). Two such
//   levers that say the same thing are one action (sameThing): the shorter
//   words name it, the longer ones describe it;
// - an activation tied to none of them: an action of its own.
// Nothing is copied: each piece stays in its table. Pure, client-safe.

import type { ActivationSummary } from "@/lib/activations/types";
import {
  actionTypeOf,
  plancheTypeOf,
  storedType,
  timingOf,
  typeFamily,
} from "@/lib/marketing/planche/types";
import { addDays, dayOffset } from "@/lib/strategy/calendar";
import type { JourneyPerson, JourneyStep } from "@/lib/ui/journey";

import {
  activationKindOf,
  contentType,
  leverType,
  pointsOf,
  sameThing,
  shortName,
} from "./kinds";
import { actionPoints, type FicheInput } from "./points";
import {
  groupLevers,
  placeRelease,
  titleIdOf,
  type MarketingReleases,
} from "./title-of";
import type { ActionRelease, MarketingAction } from "./types";

export type LeverRow = {
  id: string;
  label: string;
  state: string;
  release_id: string | null;
  release_offset_days: number | null;
  // The type a person chose on the Planche (null: read from its words).
  action_type: string | null;
  // Its sort and a period's end (null: its type's sort, no end).
  timing_kind: string | null;
  release_end_offset_days: number | null;
  title_id: string | null;
};
export type DeliverableRow = {
  id: string;
  title: string;
  lever_id: string | null;
  due_date: string | null;
  release_id: string | null;
  release_offset_days: number | null;
  action_type: string | null;
  timing_kind: string | null;
  release_end_offset_days: number | null;
};
export type DesignDeliverableRow = {
  id: string;
  title: string | null;
  strategy_deliverable_id: string | null;
  lever_id: string | null;
};
export type BudgetRow = {
  id: string;
  amount_cents: number;
  lever_id: string | null;
  deliverable_id: string | null;
  activation_id: string | null;
};

export type ProductionInput = {
  sheetId: string;
  steps: JourneyStep[];
  delivered: boolean;
  derived: boolean;
};

export type ComposeInput = {
  releases: MarketingReleases;
  // By deliverable, the titles written on it: its one title, null when
  // there are several.
  titleOf: Map<string, string | null>;
  levers: LeverRow[];
  deliverables: DeliverableRow[];
  designDeliverables: DesignDeliverableRow[];
  // By design deliverable id.
  fiches: Map<string, FicheInput & { sheetId: string }>;
  // By strategy deliverable id.
  productions: Map<string, ProductionInput>;
  quotes: Map<string, number>;
  activations: ActivationSummary[];
  budget: BudgetRow[];
  strategyValidated: boolean;
  owner: JourneyPerson | null;
  today: string;
};

/** Its date: its release's + its offset, else the date it carries. */
function dated(
  release: ActionRelease,
  offset: number | null,
  own: string | null,
) {
  if (offset !== null && release.date)
    return { date: addDays(release.date, offset), offsetDays: offset };
  const date = own;
  return {
    date,
    offsetDays: date && release.date ? dayOffset(date, release.date) : null,
  };
}

/** A content's type: the one a person chose, else its words. */
function deliverableType(d: DeliverableRow, leverLabel: string | null) {
  const chosen = storedType(d.action_type);
  return chosen ? actionTypeOf(chosen) : contentType(d.title, leverLabel);
}

/** A lever's family and type: the one a person chose, else its words. */
function kindOfLeverRow(l: LeverRow) {
  const chosen = storedType(l.action_type);
  return chosen
    ? { family: typeFamily(chosen), type: actionTypeOf(chosen) }
    : leverType(l.label);
}

export function composeActions(i: ComposeInput): MarketingAction[] {
  const out: MarketingAction[] = [];
  const usedActivations = new Set<string>();
  const sdByLever = new Map<string, number>();
  for (const d of i.deliverables)
    if (d.lever_id)
      sdByLever.set(d.lever_id, (sdByLever.get(d.lever_id) ?? 0) + 1);
  const leverById = new Map(i.levers.map((l) => [l.id, l]));
  const ddBySd = new Map(
    i.designDeliverables.flatMap((d) =>
      d.strategy_deliverable_id
        ? [[d.strategy_deliverable_id, d] as const]
        : [],
    ),
  );
  const take = (pred: (a: ActivationSummary) => boolean) => {
    const a = i.activations.find((x) => !usedActivations.has(x.id) && pred(x));
    if (a) usedActivations.add(a.id);
    return a ?? null;
  };
  const titles = new Map(i.releases.titles.map((t) => [t.id, t]));
  // Where an action stands: the title it is for, the release it counts from.
  const placed = (
    explicit: string | null | undefined,
    releaseId: string | null,
  ) => {
    const titleId = titleIdOf(i.releases, explicit, releaseId);
    return {
      title: (titleId && titles.get(titleId)) || null,
      release: placeRelease(i.releases, releaseId, titleId),
      releaseRowId: releaseId,
    };
  };
  const leverTitle = (l: LeverRow) =>
    titleIdOf(i.releases, l.title_id ?? undefined, l.release_id);
  // What a row without a release of its own stands on.
  const main: ActionRelease = i.releases.main;
  const budgetOf = (pred: (b: BudgetRow) => boolean) => {
    const lines = i.budget.filter(pred);
    return {
      estimateCents: lines.reduce((t, b) => t + b.amount_cents, 0),
      budgetLineIds: lines.map((b) => b.id),
    };
  };
  const build = (
    base: Omit<
      MarketingAction,
      | "points"
      | "done"
      | "cancelled"
      | "date"
      | "offsetDays"
      | "timing"
      | "endOffsetDays"
      | "endDate"
    >,
    opts: {
      offset: number | null;
      // Its sort as stored, and a period's end in J-n (null: none).
      timing?: string | null;
      end?: number | null;
      own: string | null;
      fiche: FicheInput | null;
      production: ProductionInput | null;
      activation: ActivationSummary | null;
    },
  ): MarketingAction => {
    const { date, offsetDays } = dated(
      base.release,
      opts.offset,
      opts.own ?? opts.activation?.dueOn ?? null,
    );
    const timing = timingOf(
      opts.timing,
      plancheTypeOf(base.type),
      offsetDays,
      opts.end ?? null,
    );
    const endOffsetDays =
      timing === "period" && offsetDays !== null ? (opts.end ?? null) : null;
    const endDate =
      endOffsetDays !== null && base.release.date
        ? addDays(base.release.date, endOffsetDays)
        : null;
    const derived = opts.production?.derived ?? false;
    const keys = pointsOf(base.family, base.type, base.name, derived);
    const points = actionPoints({
      keys,
      strategyValidated: i.strategyValidated,
      owner: i.owner,
      fiche: opts.fiche,
      production: opts.production?.steps ?? null,
      delivered: opts.production?.delivered ?? false,
      light: keys.includes("versions"),
      activation: opts.activation,
      // A period's results open at its end.
      date: endDate ?? date,
      today: i.today,
      pitch: base.type === "pitch",
      releaseDate: base.release.date,
    });
    const cancelled = opts.activation?.status === "cancelled";
    return {
      ...base,
      date,
      offsetDays,
      timing,
      endOffsetDays,
      endDate,
      points,
      cancelled,
      done: cancelled || points.every((p) => p.status === "done"),
    };
  };

  // Contents of the Brief.
  for (const d of i.deliverables) {
    const lever = d.lever_id ? leverById.get(d.lever_id) : undefined;
    const dd = ddBySd.get(d.id) ?? null;
    const fiche = dd ? (i.fiches.get(dd.id) ?? null) : null;
    const production = i.productions.get(d.id) ?? null;
    const alone = d.lever_id && sdByLever.get(d.lever_id) === 1;
    const activation =
      take((a) => a.deliverableId === d.id) ??
      (alone
        ? take((a) => a.kind === "content" && a.leverId === d.lever_id)
        : null);
    const budget = budgetOf(
      (b) =>
        b.deliverable_id === d.id ||
        (activation !== null && b.activation_id === activation.id),
    );
    out.push(
      build(
        {
          id: d.id,
          family: "content",
          type: deliverableType(d, lever?.label ?? null),
          name: d.title,
          description: null,
          ...placed(
            i.titleOf.has(d.id)
              ? i.titleOf.get(d.id)
              : (lever?.title_id ?? undefined),
            d.release_id,
          ),
          estimateCents: budget.estimateCents,
          quoteCents: i.quotes.get(d.id) ?? null,
          refs: {
            strategyDeliverableId: d.id,
            designDeliverableId: dd?.id ?? null,
            designSheetId: fiche?.sheetId ?? null,
            productionSheetId: production?.sheetId ?? null,
            leverIds: lever ? [lever.id] : [],
            activationId: activation?.id ?? null,
            budgetLineIds: budget.budgetLineIds,
          },
        },
        {
          offset: d.release_offset_days,
          own: d.due_date,
          timing: d.timing_kind,
          end: d.release_end_offset_days,
          fiche,
          production,
          activation,
        },
      ),
    );
  }

  // Contents added in the Conception, not handed yet.
  for (const dd of i.designDeliverables) {
    if (dd.strategy_deliverable_id) continue;
    const lever = dd.lever_id ? leverById.get(dd.lever_id) : undefined;
    const name = dd.title ?? "";
    const fiche = i.fiches.get(dd.id) ?? null;
    out.push(
      build(
        {
          id: dd.id,
          family: "content",
          type: contentType(name, lever?.label ?? null),
          name,
          description: null,
          ...placed(lever?.title_id ?? undefined, null),
          estimateCents: 0,
          quoteCents: null,
          refs: {
            strategyDeliverableId: null,
            designDeliverableId: dd.id,
            designSheetId: fiche?.sheetId ?? null,
            productionSheetId: null,
            leverIds: lever ? [lever.id] : [],
            activationId: null,
            budgetLineIds: [],
          },
        },
        { offset: null, own: null, fiche, production: null, activation: null },
      ),
    );
  }

  // Levers with nothing under them: one action each, the same things as one.
  const loose = i.levers.filter(
    (l) => l.state !== "rejected" && !sdByLever.has(l.id),
  );
  const groups = groupLevers(
    loose,
    (a, b) =>
      kindOfLeverRow(a).family === kindOfLeverRow(b).family &&
      sameThing(a.label, b.label),
    leverTitle,
  );
  for (const g of groups) {
    const sorted = [...g].sort((a, b) => a.label.length - b.label.length);
    const head = sorted[0];
    const ids = new Set(g.map((l) => l.id));
    const { family, type } = kindOfLeverRow(head);
    const activation =
      take(
        (a) =>
          a.leverId !== null &&
          ids.has(a.leverId) &&
          a.kind === activationKindOf(type),
      ) ?? take((a) => a.leverId !== null && ids.has(a.leverId));
    const longer = sorted.slice(1).map((l) => l.label);
    const budget = budgetOf(
      (b) =>
        (b.lever_id !== null && ids.has(b.lever_id) && !b.deliverable_id) ||
        (activation !== null && b.activation_id === activation.id),
    );
    out.push(
      build(
        {
          id: head.id,
          family,
          type,
          name: shortName(head.label),
          description:
            [
              head.label !== shortName(head.label) ? head.label : null,
              ...longer,
            ]
              .filter(Boolean)
              .join(" · ") || null,
          ...placed(head.title_id ?? undefined, head.release_id),
          quoteCents: null,
          refs: {
            strategyDeliverableId: null,
            designDeliverableId: null,
            designSheetId: null,
            productionSheetId: null,
            leverIds: g.map((l) => l.id),
            activationId: activation?.id ?? null,
            budgetLineIds: budget.budgetLineIds,
          },
          estimateCents: budget.estimateCents,
        },
        {
          offset: head.release_offset_days,
          own: null,
          timing: head.timing_kind,
          end: head.release_end_offset_days,
          fiche: null,
          production: null,
          activation,
        },
      ),
    );
  }

  // Activations created by hand, tied to nothing above.
  for (const a of i.activations) {
    if (usedActivations.has(a.id)) continue;
    const content = a.kind === "content";
    const budget = budgetOf((b) => b.activation_id === a.id);
    out.push(
      build(
        {
          id: a.id,
          family: content ? "content" : "campaign",
          type: content ? contentType(a.title, null) : a.kind,
          name: shortName(a.title),
          description: a.title !== shortName(a.title) ? a.title : null,
          release: main,
          releaseRowId: null,
          title: null,
          quoteCents: null,
          refs: {
            strategyDeliverableId: null,
            designDeliverableId: null,
            designSheetId: null,
            productionSheetId: null,
            leverIds: [],
            activationId: a.id,
            budgetLineIds: budget.budgetLineIds,
          },
          estimateCents: budget.estimateCents,
        },
        {
          offset: null,
          own: a.dueOn,
          fiche: null,
          production: null,
          activation: a,
        },
      ),
    );
  }
  return out.sort(
    (a, b) =>
      (a.date ?? "9999").localeCompare(b.date ?? "9999") ||
      a.name.localeCompare(b.name),
  );
}
