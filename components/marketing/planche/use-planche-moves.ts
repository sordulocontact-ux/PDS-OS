"use client";

import { useOptimistic, useRef, useState, useTransition } from "react";

import type {
  BoardItem,
  BoardLane,
  BoardMove,
} from "@/components/ui/planche/model";
import { toast } from "@/components/ui/toast";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import { dayOf, shortWeekday } from "@/lib/ui/planche/days";
import type { WriteResult } from "@/lib/utils/write-result";

const t = marketingPlanche;

/**
 * A move on a Marketing Planche (the Brief de sortie's, the Marketing
 * page's once the Stratégie is validated): shown at once while it is
 * written, « Déplacée à J-12 · Annuler » beside the board's title for a
 * while; refused, the card goes back and the error says why. `quiet`: a
 * move said by nothing (a need of the Brief).
 */
export function usePlancheMoves({
  base,
  lanes,
  write,
  quiet,
}: {
  base: BoardItem[];
  lanes: BoardLane[];
  write: (item: BoardItem, to: BoardMove) => Promise<WriteResult>;
  quiet?: (item: BoardItem) => boolean;
}) {
  const [items, shift] = useOptimistic(
    base,
    (list, m: { key: string } & BoardMove) =>
      list.map((i) =>
        i.key === m.key ? { ...i, lane: m.lane, offset: m.offset } : i,
      ),
  );
  const [, startMove] = useTransition();
  const laneOf = (key: string) => lanes.find((l) => l.key === key) ?? lanes[0];
  const whenOf = (m: BoardMove) => {
    if (m.offset === null) return null;
    const day = dayOf(laneOf(m.lane)?.date ?? null, m.offset);
    return t.when(m.offset, day ? shortWeekday(day) : null);
  };
  const [notice, setNotice] = useState<{
    text: string;
    undo: () => void;
  } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const say = (text: string, undo: () => void) => {
    if (timer.current) clearTimeout(timer.current);
    setNotice({ text, undo });
    timer.current = setTimeout(() => setNotice(null), 8000);
  };
  const undoNotice = () => {
    if (timer.current) clearTimeout(timer.current);
    notice?.undo();
    setNotice(null);
  };
  const move = (item: BoardItem, to: BoardMove, undoing = false) => {
    const from: BoardMove = { lane: item.lane, offset: item.offset };
    startMove(async () => {
      shift({ key: item.key, ...to });
      const result = await write(item, to);
      if (!result.ok) return void toast.error(result.error);
      if (undoing || quiet?.(item)) return;
      const when = whenOf(to);
      const other = to.lane !== from.lane ? laneOf(to.lane)?.name : null;
      // Said beside the board's title, never over the panel's buttons.
      say(
        when ? (other ? t.movedFor(when, other) : t.moved(when)) : t.toTray,
        () => move({ ...item, ...to }, from, true),
      );
    });
  };
  return { items, move, notice: notice?.text ?? null, undoNotice };
}
