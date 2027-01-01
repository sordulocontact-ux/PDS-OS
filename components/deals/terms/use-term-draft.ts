"use client";

import { useState } from "react";

// A value as one text whatever the order of its keys: the database gives a
// value back with its keys sorted its own way.
const canonical = (value: unknown): string =>
  JSON.stringify(value, (_, v: unknown) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)),
        )
      : v,
  ) ?? "null";

/**
 * What is typed in a term's control, kept while the term holds the value it
 * started from or the one this control just wrote (`sent`); when the term
 * changes elsewhere, the control starts again from it.
 */
export function useTermDraft<V, D>(
  value: V | null,
  make: (value: V | null) => D,
) {
  const source = canonical(value);
  const [state, setState] = useState(() => ({
    source,
    sent: source,
    draft: make(value),
  }));
  const kept = source === state.source || source === state.sent;
  const draft = kept ? state.draft : make(value);
  return {
    draft,
    setDraft: (next: D) =>
      setState((s) => ({
        source,
        sent: kept ? s.sent : source,
        draft: next,
      })),
    // The value this control writes with `next` typed.
    send: (next: D, written: V | null) =>
      setState({ source, sent: canonical(written), draft: next }),
  };
}
