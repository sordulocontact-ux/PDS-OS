"use client";

import { useMemo } from "react";

import { FINANCE_SEARCH_GROUPS, type SearchHit } from "@/lib/search/types";
import { normalizeSearch } from "@/lib/utils/search";

import { useFinancePulse } from "./use-finance-pulse";

// At most this many rows per group: the search finds, the list shows all.
const PER_GROUP = 6;

/**
 * Finance's records for the app's ⌘K (Sacha 30/11/2026: one search): the
 * budgets, spends, incomes, proofs and bank operations whose name, details
 * or amount as one types it (« 1500 ») hold the text. The index is read
 * once the window opens, for who reads Finance only (`enabled`), and kept
 * a minute (`useFinancePulse`).
 */
export function useFinanceHits(typed: string, enabled: boolean) {
  const pulse = useFinancePulse(enabled ? "now" : "off");
  const hits = useMemo(() => {
    const needle = normalizeSearch(typed);
    if (!needle || !pulse) return [];
    const found = pulse.items.filter((item) =>
      normalizeSearch(
        `${item.label} ${item.detail} ${item.keywords ?? ""}`,
      ).includes(needle),
    );
    return FINANCE_SEARCH_GROUPS.flatMap((group) =>
      found
        .filter((item) => item.group === group)
        .slice(0, PER_GROUP)
        .map((item): SearchHit => ({
          id: item.id,
          group: item.group,
          label: item.label,
          detail: item.detail,
          href: item.href,
        })),
    );
  }, [typed, pulse]);
  return {
    hits,
    // Not read yet while the window is open: the « no result » waits.
    pending: enabled && pulse === null,
    error: pulse?.error ?? false,
  };
}
