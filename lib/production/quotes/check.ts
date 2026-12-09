// What a quote is read against (Sacha, 07/12/2026: nothing to tick any
// more): its total against the budget planned for the production, computed
// by code. Pure, client-safe.

// Kept for the call's shape: the SQL function no longer requires them
// (20261207100101), an older call that sends them is still accepted.
export const QUOTE_CHECKS = ["amount", "delay", "scope"] as const;
export type QuoteCheckKey = (typeof QUOTE_CHECKS)[number];

/** The quote's total minus the planned budget, in cents: negative under
 * the budget, positive over it; null when no budget was planned. */
export function quoteGap(
  amountCents: number,
  envelopeCents: number | null,
): number | null {
  return envelopeCents === null ? null : amountCents - envelopeCents;
}
