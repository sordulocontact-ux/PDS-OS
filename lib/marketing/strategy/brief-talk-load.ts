import "server-only";

import { fieldHistory } from "@/lib/brief-talk/history";
import type { TalkOrigin } from "@/lib/brief-talk/types";
import type { BriefData } from "@/lib/marketing/strategy/brief-data";
import {
  MARKETING_TALK_KEYS,
  type MarketingTalkFacts,
  type MarketingTalkKey,
} from "@/lib/marketing/strategy/brief-talk";
import { createClient } from "@/lib/supabase/server";
import { formatDay } from "@/lib/utils/day";

/**
 * What the Brief de sortie's conversation reads besides BriefData: each
 * field's history (understood by PO, « modifié », « Passer »), and the
 * sentence PO opens with — the day of the exchange it understood them
 * from, read by code (the call of the proposal), else in general words.
 * With the viewer's session (RLS); nothing new is stored.
 */
export async function loadMarketingTalkFacts(
  projectId: string,
  brief: BriefData,
) {
  const supabase = await createClient();
  const fields = {
    positioning: brief.positioning,
    audiences: brief.audience.field,
  };
  const { data, error } = await supabase
    .from("field_values")
    .select("field_key, value, status, source_type, created_at")
    .eq("project_id", projectId)
    .eq("deliverable", "strategy")
    .in("field_key", [...MARKETING_TALK_KEYS])
    .order("created_at");
  if (error) console.error("[marketing] brief talk:", error.message);

  const facts: Partial<Record<MarketingTalkKey, MarketingTalkFacts>> = {};
  for (const key of MARKETING_TALK_KEYS)
    facts[key] = fieldHistory(
      data ?? [],
      key,
      fields[key]?.status === "proposed",
      "empty",
    );

  const heard = MARKETING_TALK_KEYS.flatMap((key) => {
    const p = fields[key]?.provenance;
    return facts[key]?.fromPo && p ? [p] : [];
  });
  const callId = heard.find((p) => p.kind === "call" && p.callId);
  let day: string | null = null;
  if (callId?.kind === "call" && callId.callId) {
    const { data: call } = await supabase
      .from("calls")
      .select("occurred_at")
      .eq("id", callId.callId)
      .maybeSingle();
    day = call?.occurred_at ?? null;
  }
  const intro: TalkOrigin = day
    ? { kind: "call", day: lowerFirst(formatDay(day)) }
    : heard.some((p) => p.kind === "call" || p.kind === "voice")
      ? { kind: "heard" }
      : { kind: "drafted" };
  return { facts, intro };
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
