"use client";

import { useRef, useState } from "react";

/** Stable keys for rows that can be removed from the middle (each keeps its
 * picker and what it loaded), and which ones show their detail. */
export function useRows(count: number, openAt: readonly number[]) {
  const next = useRef(count);
  const [ids, setIds] = useState(() =>
    Array.from({ length: count }, (_, i) => String(i)),
  );
  const [open, setOpen] = useState<ReadonlySet<string>>(
    () => new Set(openAt.map(String)),
  );
  return {
    ids,
    isOpen: (i: number) => open.has(ids[i]),
    toggle: (i: number) =>
      setOpen((all) => {
        const now = new Set(all);
        if (!now.delete(ids[i])) now.add(ids[i]);
        return now;
      }),
    show: (rows: readonly number[]) =>
      setOpen((all) => new Set([...all, ...rows.map((i) => ids[i])])),
    // A new row opens: there is everything to say.
    add: () => {
      const id = String(next.current++);
      setIds((all) => [...all, id]);
      setOpen((all) => new Set([...all, id]));
    },
    remove: (i: number) => setIds((all) => all.filter((_, j) => j !== i)),
  };
}

export type Rows = ReturnType<typeof useRows>;
