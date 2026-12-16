import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { settleProposal } from "@/lib/deals/call-settle";
import { dealFailure } from "@/lib/deals/errors";
import { TERM_VALUES, WRITTEN_STATE, termOf } from "@/lib/deals/terms";
import type { DealKind } from "@/lib/deals/types";
import type { Database, Json } from "@/lib/supabase/database.types";

/**
 * Writes every term PO read and the deal still shows as read — its value,
 * the term written (no state chosen since 15/12/2026) — with the caller's session (set_deal_term decides who writes and
 * keeps who and when). A term read twice (two calls): the latest wins, the
 * older is set aside. Each one is checked again by its term's format; one
 * the deal no longer knows how to read stays proposed, for a person.
 * Only on a person's gesture (« Tout valider », applyDealTermProposals):
 * since 02/12/2026 PO's reading of a call is no longer written by itself
 * (proto « Parcours d'un deal » v5, each term « À vérifier »; rule 6). A
 * split PO read only in part does not pass its format and stays proposed.
 */
export async function applyTermProposals(
  supabase: SupabaseClient<Database>,
  dealId: string,
  kind: DealKind,
): Promise<{ ok: true; applied: number } | { ok: false; error: string }> {
  const { data: rows, error } = await supabase
    .from("deal_call_proposals")
    .select("id, term_key, value, term_state")
    .eq("deal_id", dealId)
    .eq("status", "proposed")
    .eq("kind", "term")
    .order("created_at");
  if (error) return { ok: false, error: dealFailure("applyTerms", error) };

  const latest = new Map<string, NonNullable<typeof rows>[number]>();
  const older: string[] = [];
  for (const row of rows ?? []) {
    if (!row.term_key) continue;
    const before = latest.get(row.term_key);
    if (before) older.push(before.id);
    latest.set(row.term_key, row);
  }

  let applied = 0;
  for (const row of latest.values()) {
    const term = termOf(kind, row.term_key ?? "");
    const value = term && TERM_VALUES[term.format].safeParse(row.value);
    if (!term || !value?.success) continue;
    const { error: failed } = await supabase.rpc("set_deal_term", {
      p_deal_id: dealId,
      p_term_key: term.key,
      p_value: value.data as Json,
      // Who said it is kept on the proposal; the term is written (15/12/2026).
      p_state: WRITTEN_STATE,
    });
    if (failed) return { ok: false, error: dealFailure("applyTerms", failed) };
    await settleProposal(supabase, row.id, "applied");
    applied += 1;
  }
  for (const old of older) await settleProposal(supabase, old, "dismissed");
  return { ok: true, applied };
}
