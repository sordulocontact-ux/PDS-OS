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
 * while; refused, the card goes back and the error says why. A period
 * moved or stretched says its days (« Période du 10 au 20 déc. »). `quiet`:
 * a move said by nothing (a need of the Brief).
 */
export function usePlancheMoves({
  base,
  lanes,
  write,
  quiet,
  sayMove,
}: {
  base: BoardItem[];
  lanes: BoardLane[];
  write: (item: BoardItem, to: BoardMove) => Promise<WriteResult>;
  quiet?: (item: BoardItem) => boolean;
  // A board that says days in its own words (the project's Planning).
  sayMove?: (item: BoardItem, to: BoardMove) => string;
}) {
  const [items, shift] = useOptimistic(
    base,
    (list, m: { key: string } & BoardMove) =>
      list.map((i) =>
        i.key === m.key
          ? {
              ...i,
              lane: m.lane,
              offset: m.offset,
              end: m.end !== undefined ? m.end : i.end,
            }
          : i,
      ),
  );
  const [, startMove] = useTransition();
  const laneOf = (key: string) => lanes.find((l) => l.key === key) ?? lanes[0];
  const whenOf = (m: BoardMove) => {
    if (m.offset === null) return null;
    const release = laneOf(m.lane)?.date ?? null;
    const day = dayOf(release, m.offset);
    return t.when(m.offset, day ? shortWeekday(day) : null);
  };
  // A period: its days in words, else in J-n.
  const spanOf = (m: BoardMove) => {
    if (m.offset === null || m.end == null) return null;
    const release = laneOf(m.lane)?.date ?? null;
    const from = dayOf(release, m.offset);
    const to = dayOf(release, m.end);
    return from && to ? t.span(from, to) : t.spanJnWords(m.offset, m.end);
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
    const from: BoardMove = {
      lane: item.lane,
      offset: item.offset,
      end: item.end ?? null,
    };
    startMove(async () => {
      shift({ key: item.key, ...to });
      const result = await write(item, to);
      if (!result.ok) return void toast.error(result.error);
      if (undoing || quiet?.(item)) return;
      const span = item.timing === "period" ? spanOf(to) : null;
      const when = span ? t.spanned(span) : whenOf(to);
      const other = to.lane !== from.lane ? laneOf(to.lane)?.name : null;
      const said = sayMove
        ? sayMove(item, to)
        : span
          ? other
            ? t.spannedFor(span, other)
            : t.spanned(span)
          : when
            ? other
              ? t.movedFor(when, other)
              : t.moved(when)
            : t.toTray;
      // Said beside the board's title, never over the panel's buttons.
      say(said, () => move({ ...item, ...to }, from, true));
    });
  };
  return { items, move, notice: notice?.text ?? null, undoNotice };
}
