"use client";

import { useState } from "react";

/** The groups of a table the reader folded (DataTableGroupFold): every
 * group opens unfolded, a view's comfort only, never stored. */
export function useFoldedGroups<K>() {
  const [closed, setClosed] = useState<ReadonlySet<K>>(new Set());
  const toggle = (key: K) =>
    setClosed((current) => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  return { isOpen: (key: K) => !closed.has(key), toggle };
}
