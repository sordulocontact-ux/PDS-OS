"use client";

import type { ReactNode, Ref } from "react";

import { planche } from "@/lib/i18n/fr/planche";
import { cn } from "@/lib/utils";

import type { BoardItem } from "./model";

const t = planche;

/** « À dater »: the actions without a day, under the frieze. A dashed bin
 * that takes a card dropped on it, when its cards open (the Brief, the
 * Marketing page); a line of names for who only reads. */
export function BoardTray({
  ref,
  items,
  interactive,
  droppable,
  over,
  card,
}: {
  ref: Ref<HTMLDivElement>;
  items: BoardItem[];
  interactive: boolean;
  // Takes a card dropped on it: shown even empty.
  droppable: boolean;
  // A card being dragged over it.
  over: boolean;
  card: (item: BoardItem) => ReactNode;
}) {
  if (!interactive)
    return items.length > 0 ? (
      <p className="text-[length:var(--type-body-sm)] break-words text-[color:var(--text-secondary)]">
        {t.toDateRead(items.map((i) => i.name).join(", "))}
      </p>
    ) : null;
  if (!droppable && items.length === 0) return null;
  return (
    <div
      ref={ref}
      aria-label={t.toDate}
      role="group"
      className={cn(
        "flex min-h-16 flex-wrap items-center gap-2 rounded-xl border px-3 py-2 transition-colors duration-[var(--duration-fast)]",
        // Dashed where a card may be dropped (the Brief).
        droppable
          ? "border-dashed border-[color:var(--border-hover)]"
          : "border-[color:var(--border-hairline)] bg-card",
        over && "border-[color:var(--selection)] bg-[var(--selection-bg)]",
      )}
    >
      <span className="mr-1 text-[color:var(--text-secondary)]">
        {t.toDate}
      </span>
      {items.map(card)}
    </div>
  );
}
