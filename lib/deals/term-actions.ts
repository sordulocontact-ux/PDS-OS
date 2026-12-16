"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { settleProposal } from "@/lib/deals/call-settle";
import { dealFailure } from "@/lib/deals/errors";
import { withPartyNames } from "@/lib/deals/term-parties";
import { rightsRefusal } from "@/lib/deals/term-rights-input";
import { MIN_SHARES, sharesProblem } from "@/lib/deals/term-shares";
import { sharesMessage } from "@/lib/deals/term-split-input";
import {
  TERM_VALUES,
  WRITTEN_STATE,
  isCustomTermKey,
  newCustomTermKey,
  termOf,
  type TermFormat,
} from "@/lib/deals/terms";
import { DEAL_KINDS } from "@/lib/deals/types";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { deals } from "@/lib/i18n/fr/deals";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";
import type { WriteResult } from "@/lib/utils/write-result";

const t = deals;

// A value writes the term, null empties it (« À définir »): no state is
// chosen since 15/12/2026, a written term is stored WRITTEN_STATE.
const input = z.object({
  dealId: z.uuid(),
  key: z.string().min(1).max(40),
  value: z.unknown(),
  // The proposal of PO this form applies (BIZ 6).
  proposalId: z.uuid().nullish(),
});
export type DealTermInput = z.input<typeof input>;

/** Why a value is refused: a split says what is wrong with it (« il manque
 * 10 % »), the artist's rights their excess (« 12,5 points de trop »), any
 * other value is invalid. */
function refusal(format: TermFormat, raw: unknown): string {
  if (format === "rights") return rightsRefusal(raw) ?? t.errors.invalid;
  if (format !== "parties") return t.errors.invalid;
  const shares = z
    .object({
      shares: z.array(
        z.object({ party: z.unknown(), units: z.number().nullable() }),
      ),
    })
    .safeParse(raw);
  if (!shares.success) return t.errors.invalid;
  const problem = sharesProblem(
    shares.data.shares.map((s) => ({
      party: s.party ? { kind: "pds" as const } : null,
      units: s.units,
    })),
    MIN_SHARES[format],
  );
  // The party's own form (a contact named twice) is left to the full check.
  return problem && problem.kind !== "twice"
    ? sharesMessage(problem)
    : t.errors.invalid;
}

/** « Modifier un terme » (BIZ 3): a term of the deal's kind or one a person
 * added (`custom_…`), its value of its format, a split's parties named by
 * the database; no value (« Effacer ») drops it (a term added is then
 * gone). The database decides who writes and keeps the history. */
export async function setDealTerm(raw: DealTermInput): Promise<WriteResult> {
  await requireApproved();
  const p = input.safeParse(raw);
  if (!p.success) return { ok: false, error: t.errors.invalid };
  const supabase = await createClient();
  const { data: deal } = await supabase
    .from("deals")
    .select("kind")
    .eq("id", p.data.dealId)
    .maybeSingle();
  const kind = z.enum(DEAL_KINDS).safeParse(deal?.kind);
  if (!kind.success) return { ok: false, error: t.errors.notFound };
  const term = termOf(kind.data, p.data.key);
  if (!term) return { ok: false, error: t.errors.termUnknown };

  const written = p.data.value !== null && p.data.value !== undefined;
  let value: Json | null = null;
  if (written) {
    const parsed = TERM_VALUES[term.format].safeParse(p.data.value);
    if (!parsed.success)
      return { ok: false, error: refusal(term.format, p.data.value) };
    const named = await withPartyNames(
      supabase,
      p.data.dealId,
      term.format,
      parsed.data,
    );
    if (!named) return { ok: false, error: t.errors.invalid };
    value = named as Json;
  }
  const { error } = await supabase.rpc("set_deal_term", {
    p_deal_id: p.data.dealId,
    p_term_key: term.key,
    p_value: value,
    p_state: written ? WRITTEN_STATE : "to_define",
  });
  if (error) return { ok: false, error: dealFailure("setDealTerm", error) };
  if (p.data.proposalId) {
    const settled = await settleProposal(
      supabase,
      p.data.proposalId,
      "applied",
    );
    if (settled) console.error("deal proposal not settled:", settled);
  }
  revalidatePath(routes.deal(p.data.dealId));
  const done = isCustomTermKey(term.key)
    ? !written
      ? dealTerms.custom.removed
      : dealTerms.custom.saved
    : written
      ? t.done.term
      : dealTerms.cleared;
  return { ok: true, done };
}

const custom = z.object({
  dealId: z.uuid(),
  label: z.string(),
  text: z.string(),
});

/** « Ajouter un terme » (Ibé 30/11/2026, « compte YouTube »): a term of
 * this deal only, its label and what is agreed, written as agreed by the
 * person who adds it; in the next deal memo like any other. */
export async function addCustomDealTerm(
  raw: z.input<typeof custom>,
): Promise<WriteResult> {
  const p = custom.safeParse(raw);
  if (!p.success) return { ok: false, error: t.errors.invalid };
  return setDealTerm({
    dealId: p.data.dealId,
    key: newCustomTermKey(),
    value: { label: p.data.label, text: p.data.text },
  }).then((result) =>
    result.ok ? { ...result, done: dealTerms.custom.done } : result,
  );
}
