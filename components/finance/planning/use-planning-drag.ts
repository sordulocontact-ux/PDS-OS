"use client";

import {
  useOptimistic,
  useState,
  useTransition,
  type DragEvent,
  type HTMLAttributes,
} from "react";

import { toast } from "@/components/ui/toast";
import { moveToDay } from "@/lib/finance/move-day-actions";
import type { PlanningDay, PlanningMove } from "@/lib/finance/planning";

// What a drag carries (read on drop from the hook's state: a browser hides
// it during the drag).
const TYPE = "application/x-pds-planning-move";

type Moved = { key: string; from: string; to: string };

/** The days with a move taken from one day to another, its amount with it;
 * the balances wait for the page read again. */
function relocate(days: PlanningDay[], { key, from, to }: Moved) {
  const move = days
    .find((d) => d.day === from)
    ?.moves.find((m) => m.key === key);
  if (!move) return days;
  const shift = (d: PlanningDay, moves: PlanningMove[], sign: 1 | -1) => ({
    ...d,
    moves,
    inCents: d.inCents + (move.direction === "in" ? sign * move.cents : 0),
    outCents: d.outCents + (move.direction === "out" ? sign * move.cents : 0),
  });
  return days.map((d) =>
    d.day === from
      ? shift(
          d,
          d.moves.filter((m) => m.key !== key),
          -1,
        )
      : d.day === to
        ? shift(
            d,
            [...d.moves, { ...move, dueOn: null, balanceCents: null }],
            1,
          )
        : d,
  );
}

export type PlanningDrag = ReturnType<typeof usePlanningDrag>;

/**
 * Glisser pour déplacer (Ibé, 30/11/2026), with HTML's own drag and drop:
 * a movable pill (`PlanningMove.movable`) is taken to a day from today on
 * (a forecast move is never in the past), the day under it lit; on drop the
 * move shows on its new day at once, `moveToDay` writes it, and a refusal
 * puts it back with a toast. `enabled`: who writes Finance; else nothing
 * moves. The keyboard's way is « Changer la date » in the move's record.
 */
export function usePlanningDrag({
  days,
  today,
  enabled,
}: {
  days: PlanningDay[];
  today: string;
  enabled: boolean;
}) {
  const [drag, setDrag] = useState<{ move: PlanningMove; from: string }>();
  const [over, setOver] = useState<string | null>(null);
  const [, startMove] = useTransition();
  const [shown, move] = useOptimistic(days, relocate);
  const fits = (day: string) =>
    drag !== undefined && day !== drag.from && day >= today;
  const stop = () => {
    setDrag(undefined);
    setOver(null);
  };

  /** What makes a pill of `day` draggable, when it may move. */
  const pill = (
    m: PlanningMove,
    day: string,
  ): HTMLAttributes<HTMLElement> & { draggable?: boolean } => {
    if (!enabled || !m.movable) return {};
    return {
      draggable: true,
      onDragStart: (e: DragEvent) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData(TYPE, m.key);
        setDrag({ move: m, from: day });
      },
      onDragEnd: stop,
    };
  };

  /** What makes a day of the month take a pill. */
  const cell = (day: string): HTMLAttributes<HTMLElement> => {
    if (!enabled) return {};
    return {
      onDragOver: (e: DragEvent) => {
        if (!fits(day)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        if (over !== day) setOver(day);
      },
      onDragLeave: (e: DragEvent) => {
        if (
          e.relatedTarget instanceof Node &&
          e.currentTarget.contains(e.relatedTarget)
        )
          return;
        setOver((o) => (o === day ? null : o));
      },
      onDrop: (e: DragEvent) => {
        e.preventDefault();
        const taken = drag;
        stop();
        if (!taken || !fits(day)) return;
        const { target } = taken.move;
        if (target.kind === "link") return;
        startMove(async () => {
          move({ key: taken.move.key, from: taken.from, to: day });
          const result = await moveToDay({
            kind: target.kind,
            id: target.id,
            day,
          });
          if (!result.ok) toast.error(result.error);
        });
      },
    };
  };

  return {
    days: shown,
    dragging: drag?.move.key ?? null,
    over,
    pill,
    cell,
  };
}
