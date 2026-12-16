import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import {
  DEAL_CALL_PROPOSALS_INSTRUCTIONS,
  DEAL_TERM_FORMAT_HINTS,
} from "@/lib/ai/instructions/deal-call-proposals";
import { extract } from "@/lib/ai/llm";
import {
  dealCallProposalsSchema,
  type DealCallProposalsOutput,
} from "@/lib/ai/schemas/deal-call-proposals";
import type { Transcript } from "@/lib/ai/schemas/transcript";
import { resolveSaidDate } from "@/lib/assistant/said-date";
import { loadLatestTranscript } from "@/lib/calls/queries";
import {
  fold,
  valueOf,
  verified,
  type Parties,
} from "@/lib/deals/term-from-call";
import { contactsNamed } from "@/lib/deals/term-parties";
import { figuresFrom } from "@/lib/deals/term-said";
import { DEAL_TERMS, type TermState } from "@/lib/deals/terms";
import { DEAL_KINDS, type DealKind } from "@/lib/deals/types";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";
import { todayInParis } from "@/lib/insights/dates";
import type { Database, Json } from "@/lib/supabase/database.types";

type Client = SupabaseClient<Database>;
type Row = Database["public"]["Tables"]["deal_call_proposals"]["Insert"];

// The person confirms them one by one: more would bury the section.
const MAX_PROPOSALS = 20;

const STANCES: Record<string, Exclude<TermState, "to_define">> = {
  pds: "pds_proposal",
  counter: "counter_proposal",
  agreed: "confirmed",
};

/** What the model is given: the terms as keys, then the transcript, all
 * as data. */
function inputOf(kind: DealKind, transcript: Transcript) {
  const t = deals;
  return [
    "<terms>",
    ...DEAL_TERMS[kind].map(
      (term) =>
        `${term.key} : ${t.terms.labels[term.key] ?? term.key} (${DEAL_TERM_FORMAT_HINTS[term.format]})`,
    ),
    "</terms>",
    "<transcript>",
    transcript.text,
    "</transcript>",
  ].join("\n");
}

/** Why PO's reading of a call kept less than it read: counts and keys
 * only, never a word of the call (the transcript is the client's data). */
function logDropped(
  callId: string,
  read: number,
  kept: string[],
  dropped: Record<string, string[]>,
) {
  const lost = Object.entries(dropped).filter(([, keys]) => keys.length > 0);
  if (read === 0 || lost.length === 0) return;
  console.warn(
    `[deals] call ${callId}: PO read ${read} term(s), kept ${kept.length} (${kept.join(", ") || "none"}); dropped ${lost
      .map(([why, keys]) => `${why}: ${keys.join(", ")}`)
      .join("; ")}`,
  );
}

/** A provider's failure, said in one line (status, message), not a dump. */
function providerError(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const status = (error as { statusCode?: number }).statusCode;
  return [error.name, status, error.message.slice(0, 300)]
    .filter(Boolean)
    .join(" · ");
}

/**
 * Right after a deal's call report is saved (BIZ 6), PO reads the
 * transcript and proposes what changed in the negotiation: a term's value,
 * the next action (no stage: the deal moves by itself, 21/11/2026). The
 * code keeps only what it can verify — a known term, a quote found in the
 * transcript, every figure taken from it, each party of a split named for
 * sure, a date said and resolved by code — and writes them under the user's
 * session (RLS: whoever works on the call) as proposals: a term read by PO
 * stays « À vérifier » until a person confirms, corrects or sets it aside
 * on the deal's page (rule 6; proto « Parcours d'un deal » v5, `termCard`,
 * 02/12/2026, after the « ce que PO lit est validé » of 23/11). A call
 * already read is not read twice. Returns how many were proposed.
 */
export async function proposeFromDealCall(
  supabase: Client,
  callId: string,
  dealId: string,
): Promise<number> {
  const [{ data: deal }, stored, { data: already }, { data: terms }] =
    await Promise.all([
      supabase
        .from("deals")
        .select(
          "id, organization_id, kind, stage, artist:artists!deals_artist_same_org(name)",
        )
        .eq("id", dealId)
        .maybeSingle(),
      loadLatestTranscript(supabase, callId),
      supabase
        .from("deal_call_proposals")
        .select("id")
        .eq("call_id", callId)
        .limit(1),
      supabase
        .from("deal_terms")
        .select("term_key, value")
        .eq("deal_id", dealId),
    ]);
  const kind = DEAL_KINDS.find((k) => k === deal?.kind);
  if (!deal || !kind || !stored || (already?.length ?? 0) > 0) return 0;
  if (deal.stage === "signed" || deal.stage === "abandoned") return 0;
  const transcript = stored.transcript;

  let output: DealCallProposalsOutput;
  try {
    ({ output } = await extract(
      dealCallProposalsSchema,
      inputOf(kind, transcript),
      DEAL_CALL_PROPOSALS_INSTRUCTIONS,
    ));
  } catch (error) {
    // A provider failure leaves the call without proposals: said plainly
    // in the logs (the call's page still shows its report).
    console.error(
      `[deals] call ${callId}: PO could not read it: ${providerError(error)}`,
    );
    return 0;
  }

  const parties: Parties = {
    artist: deal.artist?.name?.trim() || dealTerms.parties.artistFallback,
    contacts: await contactsNamed(
      supabase,
      output.terms.flatMap((said) => said.parts.map((part) => part.party)),
    ),
  };
  // What the deal already says (its value: no state since 15/12/2026).
  const current = new Map(
    (terms ?? []).map((t) => [t.term_key, JSON.stringify(t.value)]),
  );
  const base = {
    organization_id: deal.organization_id,
    deal_id: deal.id,
    call_id: callId,
  };
  const rows: Row[] = [];
  const seen = new Set<string>();
  const dropped: Record<string, string[]> = {
    term: [],
    quote: [],
    stance: [],
    value: [],
  };
  for (const said of output.terms) {
    const key = said.term.trim();
    const term = DEAL_TERMS[kind].find((d) => d.key === key);
    const quote = verified(said.quote, transcript);
    const state = STANCES[said.stance.trim()];
    if (!term) dropped.term.push(key.slice(0, 40));
    else if (!quote) dropped.quote.push(key);
    else if (!state) dropped.stance.push(key);
    if (!term || !quote || !state || seen.has(term.key)) continue;
    const value = valueOf(term, said, quote, parties);
    if (!value) dropped.value.push(key);
    if (!value || current.get(term.key) === JSON.stringify(value)) continue;
    seen.add(term.key);
    rows.push({
      ...base,
      kind: "term",
      term_key: term.key,
      value: value as Json,
      term_state: state,
      quote,
    });
  }
  logDropped(callId, output.terms.length, [...seen], dropped);

  const action = output.nextAction.trim();
  const actionQuote = verified(output.nextActionQuote, transcript);
  if (
    action &&
    action.length <= 500 &&
    actionQuote &&
    figuresFrom(action, actionQuote)
  ) {
    const when = output.nextActionWhen.trim();
    const said =
      when && fold(actionQuote).includes(fold(when))
        ? resolveSaidDate(when, todayInParis())
        : null;
    rows.push({
      ...base,
      kind: "next_action",
      next_action: action,
      next_action_on: said?.ok ? said.date : null,
      quote: actionQuote,
    });
  }

  const kept = rows.slice(0, MAX_PROPOSALS);
  if (kept.length === 0) return 0;
  const { error } = await supabase.from("deal_call_proposals").insert(kept);
  if (error) {
    console.error(
      `[deals] call ${callId}: PO's proposals not saved: ${error.code} ${error.message}`,
    );
    return 0;
  }
  return kept.length;
}
