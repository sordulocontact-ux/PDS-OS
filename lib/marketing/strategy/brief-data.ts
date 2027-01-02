import "server-only";

import { z } from "zod";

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
  isPlancheType,
  plancheTypeOf,
  timingOf,
  type PlancheType,
  type TimingKind,
} from "@/lib/marketing/planche/types";
import { canSeeProjectBudget } from "@/lib/projects/edit-access";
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
  // The one title of a collective it is for, said beside its name; its name
  // stays the one that is edited.
  titleName: string | null;
  // That title and the release its row is written with: « Annuler » after
  // « Supprimer » gives them back.
  titleId: string | null;
  releaseRowId: string | null;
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

// The Brief as sendMarketingBrief stores it (`v: 2`, send.ts). `timing` and
// `endOffsetDays` came on 12/12/2026: a version sent before has neither.
const Frozen = z.object({
  v: z.literal(2),
  releases: z.array(
    z.object({
      id: z.string().nullable(),
      name: z.string(),
      date: z.string().nullable(),
    }),
  ),
  envelopeCents: z.number().nullable(),
  objective: z.string().nullable(),
  kpis: z.array(
    z.object({ metric: z.string(), target: z.number(), period: z.string() }),
  ),
  priority: z.string().nullable(),
  positioning: z.string().nullable(),
  audience: z.string().nullable(),
  actions: z.array(
    z.object({
      name: z.string(),
      // Since the single row of a collective (30/12/2026).
      titleName: z.string().nullable().optional(),
      family: z.enum(["content", "campaign"]),
      type: z.custom<PlancheType>(isPlancheType),
      releaseId: z.string().nullable(),
      offsetDays: z.number().nullable(),
      timing: z.string().optional(),
      endOffsetDays: z.number().nullable().optional(),
      date: z.string().nullable(),
      budgetCents: z.number(),
    }),
  ),
  restCents: z.number().nullable(),
});

/**
 * A sent version read back from its own content; null when it was written
 * before `v: 2`. The money is what its author saw: the rest and the
 * estimates only for who reads the project's budget (RLS hides them from
 * the live Brief the same way).
 */
function frozenBrief(
  document: { id: string; content: unknown },
  readsBudget: boolean,
) {
  const parsed = Frozen.safeParse(document.content);
  if (!parsed.success) return null;
  const { actions, ...brief } = parsed.data;
  const rows: BriefRow[] = actions.map((a, i) => {
    const end = a.endOffsetDays ?? null;
    return {
      ...a,
      // Its place in the version, a key to list it and nothing to write to.
      ref: { kind: "deliverable", id: `${document.id}-${i}` },
      started: true,
      titleName: a.titleName ?? null,
      titleId: null,
      releaseRowId: null,
      timing: timingOf(a.timing, a.type, a.offsetDays, end),
      endOffsetDays: end,
      budgetCents: readsBudget ? a.budgetCents : 0,
      pending: false,
      source: null,
    };
  });
  return { ...brief, restCents: readsBudget ? brief.restCents : null, rows };
}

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
    titleName: a.title?.name ?? null,
    titleId: a.title?.id ?? null,
    releaseRowId: a.releaseRowId,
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
      titleName: null,
      titleId: null,
      releaseRowId: null,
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
      titleName: null,
      titleId: null,
      releaseRowId: null,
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
  const positioning = field("positioning");
  const audience =
    field("audiences")?.value ??
    (ctx.data.audiences
      .map((a) => a.segment)
      .filter(Boolean)
      .join(", ") ||
      null);
  const latest = latestOf(ctx.docs.documents, "brief");
  // The version the direction reads or validated, as it was sent: an action
  // added, moved or removed since (add_marketing_action, Sacha 30/12/2026)
  // must not look validated. A revision open over the validated one is a
  // draft again: its live lines.
  const settled =
    latest?.state === "sent" ||
    (latest?.state === "approved" && !ctx.docs.revisionOpen);
  const frozen =
    latest && settled
      ? frozenBrief(latest, canSeeProjectBudget(ctx.access, ctx.project))
      : null;
  return {
    releases: releases.list.length > 0 ? releases.list : [releases.main],
    envelopeCents: ctx.project.budgetCents,
    objective: ctx.data.framingObjective.text,
    kpis: ctx.data.framingObjective.measures,
    priority: ctx.data.framingObjective.priority,
    positioning,
    audience: { value: audience, field: field("audiences") },
    narrative: field("narrative")?.value ?? null,
    rows,
    restCents: restOf(ctx.project.budgetCents, inBrief, others),
    latest,
    // What is read in place of the live Brief once it is settled (null: the
    // live one, always for a version sent before `v: 2`). Never written
    // from: the gestures and the send keep the live lines above.
    frozen: frozen && {
      ...frozen,
      positioning: positioning && {
        ...positioning,
        value: frozen.positioning,
      },
      audience: { value: frozen.audience, field: field("audiences") },
    },
  };
}

export type BriefData = Awaited<ReturnType<typeof loadBriefData>>;
