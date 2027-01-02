import "server-only";

import { loadDealMemos } from "@/lib/deals/memo-queries";
import { loadDealTerms } from "@/lib/deals/term-queries";
import type { TermValue } from "@/lib/deals/terms";
import type { DealKind } from "@/lib/deals/types";

/** What a deal has agreed: the terms of its validated deal memo, else its
 * terms already written. */
export async function loadSaidTerms(dealId: string, kind: DealKind) {
  const [memos, terms] = await Promise.all([
    loadDealMemos(dealId, kind),
    loadDealTerms(dealId, kind),
  ]);
  const validated = memos.find((m) => m.status === "validated");
  return validated
    ? validated.terms
    : terms.filter((t) => t.state !== "to_define");
}

type Said = Awaited<ReturnType<typeof loadSaidTerms>>;

/** The term that pays the person: the advance, the fee or the minimum
 * guarantee. */
export function payTerm(said: Said) {
  return ["advance", "fee", "minimum_guarantee"]
    .map((key) => said.find((t) => t.key === key))
    .find(Boolean);
}

export function centsOf(value: TermValue | null): number | null {
  return value && typeof value === "object" && "cents" in value
    ? (value.cents as number)
    : null;
}
