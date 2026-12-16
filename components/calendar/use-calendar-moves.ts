"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import type { EntryMove } from "@/components/calendar/calendar-item";
import { useDayDrag } from "@/components/calendar/use-day-drag";
import { toast } from "@/components/ui/toast";
import {
  isMovableKind,
  sortItems,
  type CalendarItem,
} from "@/lib/calendar/items";
import { moveCalendarItem } from "@/lib/calendar/move-actions";
import { calendar } from "@/lib/i18n/fr/calendar";
import { calls } from "@/lib/i18n/fr/calls";
import { addDays } from "@/lib/utils/calendar-period";

const fr = { calendar, calls };

export type Place = { day: string; minute: number | null };

const longDay = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

// Alt and an arrow: a day sideways, a week up or down (the month's rows).
const STEP: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

/**
 * The Calendrier's dates that may move (`item.moveId`), dragged to another
 * day or, in the week's hours, to another hour: shown at their new place at
 * once, saved by `moveCalendarItem`, put back with a toast if it refuses. The
 * server's next data carries the move and replaces the local places. The
 * keyboard's way is here too (Alt and the arrows). The same pattern as the
 * Calls' `useReschedule`, for every date but a call dragged in the hours.
 */
export function useCalendarMoves(items: CalendarItem[], today: string) {
  const [, startTransition] = useTransition();
  const [moves, setMoves] = useState<{
    source: CalendarItem[];
    places: Map<string, Place>;
  }>({ source: items, places: new Map() });
  // New data from the server: the moves are in it.
  const places =
    moves.source === items ? moves.places : new Map<string, Place>();
  if (moves.source !== items) setMoves({ source: items, places });
  // The item a key moved: its element is rebuilt in another cell, the focus
  // goes back to it.
  const refocus = useRef<string | null>(null);

  const placedAt = (item: CalendarItem): CalendarItem => {
    const place = places.get(item.key);
    return place ? { ...item, ...place } : item;
  };

  function setPlace(key: string, place: Place | null) {
    setMoves((current) => {
      const next = new Map(current.places);
      if (place) next.set(key, place);
      else next.delete(key);
      return { source: current.source, places: next };
    });
  }

  /** `announce`: said once saved (the keyboard's move, which shows nothing). */
  function move(item: CalendarItem, place: Place, announce = false) {
    if (
      item.moveId === null ||
      !isMovableKind(item.kind) ||
      (place.day === item.day && place.minute === item.minute)
    )
      return;
    const { kind, moveId } = item;
    setPlace(item.key, place);
    startTransition(async () => {
      const result = await moveCalendarItem({
        kind,
        id: moveId,
        day: place.day,
        // Only a change of hour is sent: else its own stays.
        minute: place.minute !== item.minute ? place.minute : null,
      });
      if (!result.ok) {
        setPlace(item.key, null);
        toast.error(fr.calendar.move.errors[result.error]);
        return;
      }
      if (result.googleFailed)
        toast.warning(fr.calls.calendar.googleMoveFailed);
      else if (announce)
        toast(
          fr.calendar.move.done(
            longDay.format(new Date(`${place.day}T00:00:00Z`)),
          ),
        );
    });
  }

  const drag = useDayDrag({
    today,
    onMove: (key, day) => {
      const item = items.find((i) => i.key === key);
      if (!item) return;
      const held = placedAt(item);
      move(held, { day, minute: held.minute });
    },
  });

  const placed = items.map(placedAt);
  // The held item is drawn on the day it would land on.
  const shown = sortItems(
    drag.target
      ? placed.map((item) =>
          item.key === drag.target?.id
            ? { ...item, day: drag.target.day }
            : item,
        )
      : placed,
  );

  useEffect(() => {
    const key = refocus.current;
    if (!key) return;
    refocus.current = null;
    document
      .querySelector<HTMLElement>(`[data-item-key="${CSS.escape(key)}"]`)
      ?.focus();
  }, [shown]);

  /** Alt and the arrows on a movable item: a day or a week, never the past. */
  function keyMove(item: CalendarItem, e: React.KeyboardEvent) {
    const step = STEP[e.key];
    if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || step === undefined)
      return;
    e.preventDefault();
    const day = addDays(item.day, step);
    if (day < today) {
      toast.error(fr.calendar.move.errors.past);
      return;
    }
    refocus.current = item.key;
    move(item, { day, minute: item.minute }, true);
  }

  /** What makes an item of a day grid movable, when the viewer may move it. */
  function entry(item: CalendarItem): EntryMove | undefined {
    if (item.moveId === null) return undefined;
    return {
      onPointerDown: (e) => drag.press({ id: item.key, day: item.day }, e),
      onClick: (e) => {
        if (drag.consumeClick()) e.preventDefault();
      },
      onKeyDown: (e) => keyMove(item, e),
      dragging: drag.target?.id === item.key,
    };
  }

  return {
    shown,
    // The day under the held item: lit by the board.
    dropDay: drag.target?.day ?? null,
    heldKey: drag.target?.id ?? null,
    // Whether a click follows a drag (then it does nothing: not a creation).
    consumeClick: drag.consumeClick,
    move,
    keyMove,
    entry,
  };
}
