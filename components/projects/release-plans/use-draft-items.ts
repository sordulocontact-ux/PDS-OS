"use client";

import { useState } from "react";

import { usePlanDraft } from "@/components/projects/release-plans/plan-draft";
import { draftId, type TitlePlanConfig } from "@/lib/projects/title-plan/model";
import type { WriteResult } from "@/lib/utils/write-result";

/**
 * A short list written in place (the placements, the phases): a new line is
 * the page's own until it has a name — the draft keeps no line without one —
 * then saved with everything already typed on it.
 */
export function useDraftItems<T extends { id: string }>({
  read,
  patch,
  blank,
  named,
  missing,
}: {
  read: (config: TitlePlanConfig) => T[];
  patch: (items: T[]) => TitlePlanConfig;
  blank: (id: string) => T;
  named: (item: T) => boolean;
  // Said under a line that has no name.
  missing: string;
}) {
  const { config, write, run } = usePlanDraft();
  const [added, setAdded] = useState<T[]>([]);
  const saved = read(config);
  const items = [
    ...saved,
    ...added.filter((a) => !saved.some((x) => x.id === a.id)),
  ];
  return {
    items,
    // The line just added takes the focus.
    isNew: (id: string) => added.some((a) => a.id === id),
    add: () => setAdded((list) => [...list, blank(draftId())]),
    remove: (id: string) => {
      setAdded((list) => list.filter((x) => x.id !== id));
      if (saved.some((x) => x.id === id))
        run((now) => patch(read(now).filter((x) => x.id !== id)));
    },
    put: async (item: T, change: Partial<T>): Promise<WriteResult> => {
      const next = { ...item, ...change };
      if (!named(next)) {
        setAdded((list) => list.map((x) => (x.id === item.id ? next : x)));
        return { ok: false, error: missing };
      }
      return write((now) => {
        const list = read(now);
        return patch(
          list.some((x) => x.id === item.id)
            ? list.map((x) => (x.id === item.id ? { ...x, ...change } : x))
            : [...list, next],
        );
      });
    },
  };
}
