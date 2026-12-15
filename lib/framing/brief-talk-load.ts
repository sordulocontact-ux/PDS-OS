import "server-only";

import type { TalkOrigin } from "@/lib/brief-talk/types";
import {
  fieldHistory,
  historyAhead,
  isTalkPass,
} from "@/lib/brief-talk/history";
import type { Provenance } from "@/lib/framing/brief";
import {
  PASS_KEY,
  TALK_KEYS,
  type FramingTalkFacts,
  type FramingTalkKey,
} from "@/lib/framing/brief-talk";
import { assessFraming } from "@/lib/framing/assess";
import { briefModel, fieldOf } from "@/lib/framing/brief-form";
import { loadFramingKnowledge } from "@/lib/framing/knowledge";
import type { FramingJourneyContext } from "@/lib/framing/journey-context";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";
import { createClient } from "@/lib/supabase/server";
import { formatDay } from "@/lib/utils/day";

// What the conversation reads besides the Brief's model (proto
// brief-questions, version 13): for each line, whether PO understood it
// (the exchange, notes, the creation: in the recap, never asked), whether
// its answer replaced another (« modifié »), whether « Passer » was
// recorded, and the sentence PO opens with. Read from the answers' history
// with the viewer's session (RLS), never from the browser; nothing new is
// stored: « Passer » is the question set aside (dismissQuestion), « Oui,
// c'est ça » the proposals confirmed (confirmBriefUnderstood).

const FIELD_KEYS = [
  "target_date",
  "budget_envelope",
  "calendar_constraints",
  "objective",
  "success_criteria",
  "main_priority",
] as const;

type Row = { source_type: string; review_status: string };

export async function loadFramingTalkFacts(ctx: FramingJourneyContext) {
  const { k, assessment, model, call } = ctx;
  const projectId = k.project.id;
  const supabase = await createClient();
  const [history, needs, deadlines, team] = await Promise.all([
    supabase
      .from("field_values")
      .select("id, field_key, value, status, source_type, created_at")
      .eq("project_id", projectId)
      .eq("deliverable", "brief")
      .in("field_key", [...FIELD_KEYS])
      .order("created_at"),
    supabase
      .from("needs")
      .select("source_type, review_status")
      .eq("project_id", projectId),
    supabase
      .from("framing_deadlines")
      .select("source_type, review_status")
      .eq("project_id", projectId),
    supabase
      .from("project_team_members")
      .select("source_type, review_status")
      .eq("project_id", projectId)
      .eq("role_key", "creative_direction"),
  ]);
  for (const r of [history, needs, deadlines, team])
    if (r.error) console.error("[framing] brief talk:", r.error.message);

  const states = assessment.dimensions.flatMap((d) => d.questions);
  const state = (key: string) => states.find((q) => q.key === key);
  // Where each line comes from: the sentence PO opens with reads the
  // recap's lines only.
  const origin: Partial<Record<FramingTalkKey, Provenance>> = {};
  let current: FramingTalkKey = TALK_KEYS[0];
  const quoteOf = (p: Provenance | null | undefined) => {
    if (!p) return null;
    origin[current] = p;
    return "quote" in p && p.quote ? p.quote : null;
  };

  const lines = (rows: Row[] | null, proposed: boolean) => {
    const list = rows ?? [];
    const fromPo = proposed || list.some((r) => r.source_type !== "manual");
    return {
      fromPo,
      edited:
        list.some((r) => r.review_status === "rejected") ||
        (fromPo && list.some((r) => r.source_type === "manual")),
    };
  };

  const facts: Partial<Record<FramingTalkKey, FramingTalkFacts>> = {};
  for (const key of TALK_KEYS) {
    current = key;
    const field = fieldOf(model, key);
    const q = state(PASS_KEY[key]);
    let fromPo = false;
    let edited = false;
    let quote: string | null = null;
    if ((FIELD_KEYS as readonly string[]).includes(key)) {
      ({ fromPo, edited } = fieldHistory(
        history.data ?? [],
        key,
        Boolean(field?.proposed),
        "dismissed",
      ));
      quote = quoteOf(q?.provenance);
    } else if (key === "needs") {
      ({ fromPo, edited } = lines(needs.data, Boolean(field?.proposed)));
      quote = quoteOf(k.framing.needs.find((n) => n.provenance)?.provenance);
    } else if (key === "deadlines") {
      ({ fromPo, edited } = lines(deadlines.data, Boolean(field?.proposed)));
      quote = quoteOf(k.deadlines.find((d) => d.provenance)?.provenance);
    } else if (key === "creative_direction") {
      // The creative director named at the project's creation is known
      // without PO's questions: in the recap, as what was said.
      const named = k.creatives[0]?.personId ?? null;
      const holder =
        field?.editor.kind === "member" ? field.editor.holder : null;
      const roles = lines(team.data, Boolean(field?.proposed));
      fromPo = roles.fromPo || named !== null;
      edited =
        named !== null
          ? Boolean(holder?.personId) && holder?.personId !== named
          : roles.edited;
      quote = quoteOf(
        k.framing.team.find((m) => m.role_key === "creative_direction")
          ?.provenance,
      );
    }
    facts[key] = {
      fromPo,
      edited,
      // « Passer » of this conversation only: a row set aside by an older
      // screen makes no « Je passe » (lib/brief-talk/history.ts).
      passed: isTalkPass(
        k.framing.briefRows.find((r) => r.field_key === PASS_KEY[key]),
        "dismissed",
      ),
      none: q?.status === "known" && q.answer?.kind === "none",
      quote,
    };
  }

  // The sentence PO opens with: the framing call's day when what it
  // understood comes from it, read by code (framing_calls).
  const provenances = TALK_KEYS.flatMap((key) => {
    const p = origin[key];
    return facts[key]?.fromPo && p ? [p] : [];
  });
  const fromCall = provenances.filter((p) => p.kind === "call");
  const heardOn =
    call?.reported &&
    fromCall.some((p) => p.kind === "call" && p.callId === call.callId)
      ? call.occurredAt
      : null;
  const fromNotes = provenances.some(
    (p) => p.kind === "record" && p.label === framingBrief.notes.sourceLabel,
  );
  const intro: TalkOrigin = heardOn
    ? { kind: "call", day: lowerFirst(formatDay(heardOn)) }
    : fromCall.length > 0
      ? { kind: "heard" }
      : fromNotes
        ? { kind: "notes" }
        : { kind: "known" };
  // The view the page read is behind the answers (a write of the same
  // gesture it did not see): the page reads the Brief again.
  const stale = historyAhead(
    history.data ?? [],
    k.framing.briefRows,
    FIELD_KEYS,
  );
  return { facts, intro, stale };
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * The conversation's facts, and the model it reads: the step's kept one,
 * or — when the answers' history is ahead of it (a write of the same
 * gesture it missed) — the Brief read again, fresh, so that everything PO
 * understood is in the recap before « Oui, c'est ça ».
 */
export async function loadFramingTalk(ctx: FramingJourneyContext) {
  const kept = await loadFramingTalkFacts(ctx);
  if (!kept.stale) return { ...kept, model: ctx.model };
  const k = await loadFramingKnowledge(ctx.k.project.id, ctx.access);
  if (!k) return { ...kept, model: ctx.model };
  const assessment = assessFraming(k);
  const model = briefModel(k, assessment);
  const fresh = await loadFramingTalkFacts({ ...ctx, k, assessment, model });
  return { ...fresh, model };
}
