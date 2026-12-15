import "server-only";

import { contentType, leverType } from "@/lib/marketing/actions/kinds";
import { loadMarketingActions } from "@/lib/marketing/actions/load";
import { loadMarketingReleases } from "@/lib/marketing/actions/releases";
import {
  actionStarted,
  costOf,
  type ActionFamily,
} from "@/lib/marketing/actions/types";
import { restOf } from "@/lib/marketing/plan/load";
import {
  plancheTypeOf,
  timingOf,
  type PlancheType,
  type TimingKind,
} from "@/lib/marketing/planche/types";
import { latestOf } from "@/lib/strategy/documents/model";
import type { StrategyStepData } from "@/lib/strategy/step-data";
import { createClient } from "@/lib/supabase/server";

/** A line of the Brief's actions, with what it is written as. */
export type BriefRow = {
  // deliverable / lever: an action of the Brief; need: a need confirmed at
  // the Cadrage, kept as an action when the Brief is sent; proposal: PO's,
  // kept or removed one by one (rule 21).
  ref: { kind: "deliverable" | "lever" | "need" | "proposal"; id: string };
  name: string;
  family: ActionFamily;
  // One of the eight types of the Planche (its icon, its tile).
  type: PlancheType;
  // Its Fiche, its production or its activation exists: its type is said,
  // no longer changed (Sacha 04/12/2026).
  started: boolean;
  releaseId: string | null;
  offsetDays: number | null;
  // Its sort (échéance, lancement, période) and a period's end in J-n
  // (12/12/2026, lib/marketing/planche/types.ts).
  timing: TimingKind;
  endOffsetDays: number | null;
  date: string | null;
  budgetCents: number;
  // A need or a proposal: not an action yet.
  pending: boolean;
  source: string | null;
};

/**
 * The Brief de sortie as its page reads it (proto marketing-action.html,
 * briefView): what the Cadrage decided (dates, envelope, objective, KPIs,
 * priority), the positioning and the public, then the actions in J-n of
 * their release, with the one « reste ».
 */
export async function loadBriefData(projectId: string, ctx: StrategyStepData) {
  const supabase = await createClient();
  const [releases, actions, proposals, budget] = await Promise.all([
    loadMarketingReleases(projectId),
    loadMarketingActions(projectId),
    supabase
      .from("strategy_proposals")
      .select("id, text, offset_days, source_quote")
      .eq("project_id", projectId)
      .eq("kind", "deliverable")
      .eq("state", "proposed")
      .order("created_at"),
    supabase
      .from("budget_lines")
      .select("id, amount_cents")
      .eq("project_id", projectId),
  ]);
  const inBrief = actions.filter(
    (a) =>
      a.refs.strategyDeliverableId ||
      (a.refs.leverIds.length > 0 && !a.refs.designDeliverableId),
  );
  const rows: BriefRow[] = inBrief.map((a) => ({
    ref: a.refs.strategyDeliverableId
      ? { kind: "deliverable", id: a.refs.strategyDeliverableId }
      : // The lever that names the action (compose's id), whose dates it reads.
        { kind: "lever", id: a.id },
    name: a.name,
    family: a.family,
    type: plancheTypeOf(a.type),
    started: actionStarted(a),
    releaseId: a.release.id,
    offsetDays: a.offsetDays,
    timing: a.timing,
    endOffsetDays: a.endOffsetDays,
    date: a.date,
    budgetCents: costOf(a),
    pending: false,
    source: null,
  }));
  for (const n of ctx.data.openNeeds) {
    const kind = leverType(n.label);
    const type = plancheTypeOf(kind.type);
    rows.push({
      ref: { kind: "need", id: n.id },
      name: n.label,
      family: kind.family,
      type,
      started: false,
      releaseId: releases.main.id,
      offsetDays: null,
      timing: timingOf(null, type, null, null),
      endOffsetDays: null,
      date: null,
      budgetCents: 0,
      pending: false,
      source: "need",
    });
  }
  for (const p of proposals.data ?? []) {
    const type = plancheTypeOf(contentType(p.text, null));
    rows.push({
      ref: { kind: "proposal", id: p.id },
      name: p.text,
      family: "content",
      type,
      started: false,
      releaseId: releases.main.id,
      offsetDays: p.offset_days,
      timing: timingOf(null, type, p.offset_days, null),
      endOffsetDays: null,
      date: null,
      budgetCents: 0,
      pending: true,
      source: p.source_quote,
    });
  }
  const inActions = new Set(inBrief.flatMap((a) => a.refs.budgetLineIds));
  const others = (budget.data ?? [])
    .filter((l) => !inActions.has(l.id))
    .reduce((sum, l) => sum + l.amount_cents, 0);
  const field = (key: string) =>
    ctx.data.fields.find((f) => f.key === key) ?? null;
  const audience =
    field("audiences")?.value ??
    (ctx.data.audiences
      .map((a) => a.segment)
      .filter(Boolean)
      .join(", ") ||
      null);
  const latest = latestOf(ctx.docs.documents, "brief");
  return {
    releases: releases.list.length > 0 ? releases.list : [releases.main],
    envelopeCents: ctx.project.budgetCents,
    objective: ctx.data.framingObjective.text,
    kpis: ctx.data.framingObjective.measures,
    priority: ctx.data.framingObjective.priority,
    positioning: field("positioning"),
    audience: { value: audience, field: field("audiences") },
    narrative: field("narrative")?.value ?? null,
    rows,
    restCents: restOf(ctx.project.budgetCents, inBrief, others),
    latest,
  };
}

export type BriefData = Awaited<ReturnType<typeof loadBriefData>>;
