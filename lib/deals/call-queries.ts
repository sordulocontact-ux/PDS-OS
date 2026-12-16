import "server-only";

import { asCallStatus, type CallStatus } from "@/lib/calls/constants";
import { passageOf, passagesOf } from "@/lib/calls/passages";
import { loadLatestTranscript } from "@/lib/calls/queries";
import { parseTermValue } from "@/lib/deals/term-format";
import {
  termOf,
  TERM_STATES,
  type TermState,
  type TermValue,
} from "@/lib/deals/terms";
import type { DealKind } from "@/lib/deals/types";
import { createClient } from "@/lib/supabase/server";

// Read with the user's session: a deal's calls and proposals are seen by
// whoever reads the deal (BIZ 6, can_see_call's deal branch).

/** A call of the deal, for its page's list. */
export type DealCall = {
  id: string;
  title: string;
  occurredAt: string;
  endsAt: string | null;
  durationMinutes: number | null;
  status: CallStatus;
  audioPath: string | null;
  errorCode: string | null;
  closed: boolean;
  // Who planned it: the project's owner may move a call she planned.
  createdBy: string | null;
  // Its video link (Meet, Zoom…): « Rejoindre » on its card while it is to
  // come (Sacha 01/12/2026, as in the proto).
  meetingUrl: string | null;
  // Its latest report's summary, folded in its card on the deal (Sacha
  // 24/11/2026: « je n'ai pas de résumé de la réunion »); RLS decides.
  summary: string | null;
};

export async function loadDealCalls(dealId: string): Promise<DealCall[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("calls")
    .select(
      "id, title, occurred_at, ends_at, duration_minutes, status, audio_path, error_code, created_by, meeting_url, closures:call_closures!call_closures_call_same_org(id), reports:call_reports!call_reports_call_same_org(summary, created_at)",
    )
    .eq("deal_id", dealId)
    .order("occurred_at", { ascending: false })
    .limit(100);
  if (error) console.error("loadDealCalls:", error.message);
  return (data ?? []).map((c) => ({
    id: c.id,
    title: c.title,
    occurredAt: c.occurred_at,
    endsAt: c.ends_at,
    durationMinutes: c.duration_minutes,
    status: asCallStatus(c.status),
    audioPath: c.audio_path,
    errorCode: c.error_code,
    closed: c.closures.length > 0,
    createdBy: c.created_by,
    meetingUrl: c.meeting_url,
    summary:
      [...c.reports].sort((a, b) => b.created_at.localeCompare(a.created_at))[0]
        ?.summary ?? null,
  }));
}

/** What PO proposed from a call, still waiting for a person. */
export type DealCallProposal = {
  id: string;
  callId: string;
  callTitle: string;
  callAt: string;
  quote: string;
  // Who said it, read from the transcript's line by code (« Sarah
  // Benali »); none when the source does not say.
  speaker: string | null;
} & (
  | {
      kind: "term";
      termKey: string;
      value: TermValue;
      state: Exclude<TermState, "to_define">;
    }
  | { kind: "next_action"; action: string; on: string | null }
);

const isState = (v: string | null): v is Exclude<TermState, "to_define"> =>
  v !== null &&
  v !== "to_define" &&
  (TERM_STATES as readonly string[]).includes(v);

/** The deal's proposals still « proposé » (or, `applied`, the terms PO
 * wrote, their passage shown under the term), oldest call first; one whose
 * term left the configuration is not shown. */
export async function loadDealCallProposals(
  dealId: string,
  kind: DealKind,
  status: "proposed" | "applied" = "proposed",
): Promise<DealCallProposal[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("deal_call_proposals")
    .select(
      "id, call_id, kind, term_key, value, term_state, stage, next_action, next_action_on, quote, call:calls!deal_call_proposals_call_same_org(title, occurred_at)",
    )
    .eq("deal_id", dealId)
    .eq("status", status)
    // No stage proposals since 21/11/2026 (the deal moves by itself): the
    // older ones are not shown.
    .neq("kind", "stage")
    .order("created_at");
  if (error) console.error("loadDealCallProposals:", error.message);
  // Each call's transcript as lines, once, to say who said each passage.
  const callIds = [...new Set((data ?? []).map((p) => p.call_id))];
  const lines = new Map(
    await Promise.all(
      callIds.map(async (id) => {
        const stored = await loadLatestTranscript(supabase, id);
        return [id, stored ? passagesOf(stored.transcript) : []] as const;
      }),
    ),
  );
  const speakerOf = (callId: string, quote: string) => {
    const passages = lines.get(callId) ?? [];
    return passages[passageOf(passages, quote)]?.speaker ?? null;
  };
  return (data ?? []).flatMap((p): DealCallProposal[] => {
    const base = {
      id: p.id,
      callId: p.call_id,
      callTitle: p.call?.title ?? "",
      callAt: p.call?.occurred_at ?? "",
      quote: p.quote,
      speaker: speakerOf(p.call_id, p.quote),
    };
    if (p.kind === "term" && p.term_key) {
      const term = termOf(kind, p.term_key);
      const value = term ? parseTermValue(term.format, p.value) : null;
      return term && value && isState(p.term_state)
        ? [
            {
              ...base,
              kind: "term",
              termKey: term.key,
              value,
              state: p.term_state,
            },
          ]
        : [];
    }
    if (p.kind === "next_action" && p.next_action)
      return [
        {
          ...base,
          kind: "next_action",
          action: p.next_action,
          on: p.next_action_on,
        },
      ];
    return [];
  });
}

/** The next call still to hold of a deal, beside its next action (UX test
 * of 12/11/2026: its hour sat at the bottom of the page). */
export function nextDealCall(calls: DealCall[]): DealCall | null {
  const now = Date.now();
  return (
    calls
      .filter((c) => !c.closed && Date.parse(c.occurredAt) >= now)
      .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))[0] ?? null
  );
}

// Sent and not done yet: its processing runs on the deal's page.
const PROCESSING: ReadonlySet<string> = new Set([
  "uploaded",
  "transcribing",
  "transcribed",
  "extracting",
  "failed",
]);

/** A recording with no speech: nothing to process or retry (error_code
 * transcript_empty). It holds the deal's « Maintenant » only while the deal
 * waits for its call (its « Continuer » is there); once the deal moved on,
 * it is done (Sacha 16/12/2026). */
const isSilent = (c: DealCall) =>
  c.status === "failed" && c.errorCode === "transcript_empty";

/** The deal's call to record, or whose recording is being processed,
 * recorded in place on the deal's page, never by a detour through the
 * call's page (Sacha 01/12/2026, rule of 07/11 for every module): one being
 * processed, else the first one not recorded yet, past or to come. */
export function dealCallToHold(
  calls: DealCall[],
  stage: string,
): DealCall | null {
  const waiting = stage === "to_contact" || stage === "call_planned";
  const open = calls.filter((c) => !c.closed && (waiting || !isSilent(c)));
  return (
    open.find((c) => PROCESSING.has(c.status)) ??
    open
      .filter((c) => c.status === "draft" && !c.audioPath)
      .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))[0] ??
    null
  );
}

/** Whether the reader records a deal's call (SQL is_call_owner): whoever
 * writes the deal, its project's owner, or whoever planned the call. */
export const recordsDealCall = (
  deal: { canWrite: boolean; ownsProject: boolean },
  call: DealCall,
  me: string | null,
) =>
  deal.canWrite || deal.ownsProject || (me !== null && call.createdBy === me);

/** A call of the deal took place (its start passed, or its recording is in,
 * even before the planned hour): « Négociation » may follow
 * (negotiation_needs_call, Sacha 21/11 and 16/12/2026). */
export function dealCallHeld(calls: DealCall[]): boolean {
  const now = Date.now();
  return calls.some(
    (c) => Date.parse(c.occurredAt) <= now || c.audioPath !== null,
  );
}
