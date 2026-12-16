"use client";

import { useEffect, useRef } from "react";

import type { EntryMove } from "@/components/calendar/calendar-item";
import { HELD } from "@/components/calendar/drag-style";
import {
  eventClass,
  eventLabel,
  EventContent,
} from "@/components/calls/calendar-event";
import {
  useGridDrag,
  type GridPreview,
} from "@/components/calls/calendar/use-grid-drag";
import { dayEvents, type CalendarEvent } from "@/lib/calls/calendar";
import { calls } from "@/lib/i18n/fr/calls";
import { cn } from "@/lib/utils";
import { clock } from "@/lib/utils/calendar-period";

const fr = { calls };

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
// Scrolled to on arrival: just before the working day, or the earliest call.
const ARRIVAL_MINUTE = 7 * 60 + 30;

const utc = (day: string) => new Date(`${day}T00:00:00Z`);
const weekday = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  timeZone: "UTC",
});
const dayNumber = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  timeZone: "UTC",
});

type Place = { day: string; start: number; end: number };

/** A date with an hour that is not a call (a shoot, a session): drawn on its
 * slot, opened by its own link. `moving`: the viewer may drag it to another
 * slot (where it lands; the keyboard's way); `node` then gets what makes it
 * draggable. Without `moving`, nothing says it could move. */
export type TimeMark = Place & {
  key: string;
  node: (move: EntryMove | undefined) => React.ReactNode;
  moving?: {
    onMove: (place: Place) => void;
    onKeyDown: (event: React.KeyboardEvent) => void;
  };
};

// The hours' column, then the seven days.
const columnsClass =
  "grid grid-cols-[var(--calendar-gutter)_repeat(7,minmax(0,1fr))]";

// Geometry computed by code; the hour's height is a token.
const at = (minute: number) => `calc(${minute / 60} * var(--calendar-hour))`;

/**
 * The calendar's week, as in Teams: 24 hours scrolled to the working day,
 * a column per day, the dates without an hour above (`allDay`), the calls
 * and the other dates with an hour (`marks`) side by side where they
 * overlap, today's line. Click or drag on a free slot to create; drag a call
 * to move it, its bottom edge to stretch it; click a call to open its card.
 * The dates that may move (`marks[].moving`) are dragged the same way, to a
 * day from today on; `dropDay` lights the day a date without an hour is held
 * over (those above the hours).
 */
export function TimeGrid({
  days,
  events,
  marks = [],
  allDay,
  dropDay = null,
  today,
  onCreate,
  onMove,
  onOpen,
}: {
  days: string[];
  events: CalendarEvent[];
  marks?: TimeMark[];
  allDay?: (day: string) => React.ReactNode;
  dropDay?: string | null;
  today: { day: string; minute: number };
  onCreate: (place: Place) => void;
  onMove: (event: CalendarEvent, place: Place) => void;
  onOpen: (event: CalendarEvent, anchor: HTMLElement) => void;
}) {
  const t = fr.calls.calendar;
  const scroller = useRef<HTMLDivElement>(null);
  const hourCell = useRef<HTMLDivElement>(null);
  const columns = useRef(new Map<string, HTMLElement>());
  const hourPx = () => hourCell.current?.offsetHeight ?? 48;
  const drag = useGridDrag({
    days,
    minDay: today.day,
    columnOf: (day) => columns.current.get(day) ?? null,
    hourPx,
    onDraw: onCreate,
    onMove: (id, place) => {
      const event = events.find((e) => e.call.id === id);
      if (event) onMove(event, place);
      else marks.find((m) => m.key === id)?.moving?.onMove(place);
    },
  });

  // On arrival and on each new period: the working day in view.
  const earliest = Math.min(
    ARRIVAL_MINUTE,
    ...[...events, ...marks].map((e) => e.start - 30),
  );
  useEffect(() => {
    if (scroller.current)
      scroller.current.scrollTop = (Math.max(0, earliest) / 60) * hourPx();
    // Only when the period changes, not on every move.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days.join()]);

  // What is dragged is drawn where it would land.
  const preview = drag.preview;
  const held = (id: string) =>
    preview !== null && preview.kind !== "draw" && preview.id === id;
  const placed = events.map((e) =>
    preview && preview.kind !== "draw" && held(e.call.id)
      ? { ...e, day: preview.day, start: preview.start, end: preview.end }
      : e,
  );
  const slots = [
    ...placed.map((event) => ({
      day: event.day,
      start: event.start,
      end: event.end,
      event,
      mark: null,
    })),
    ...marks.map((mark) =>
      preview && preview.kind !== "draw" && held(mark.key)
        ? {
            day: preview.day,
            start: preview.start,
            end: preview.end,
            event: null,
            mark,
          }
        : {
            day: mark.day,
            start: mark.start,
            end: mark.end,
            event: null,
            mark,
          },
    ),
  ];

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card",
        preview && "select-none",
        preview?.kind === "move" && "cursor-grabbing",
        preview?.kind === "resize" && "cursor-ns-resize",
      )}
    >
      <div
        ref={scroller}
        className="max-h-[var(--calendar-viewport)] overflow-y-auto overscroll-contain"
      >
        <div
          className={cn(
            columnsClass,
            "sticky top-0 z-20 border-b border-[color:var(--border-hairline)] bg-card",
          )}
        >
          <span aria-hidden />
          {days.map((day) => (
            <div
              key={day}
              data-day={day}
              aria-current={day === today.day ? "date" : undefined}
              className={cn(
                "flex flex-col items-center gap-0.5 py-2",
                dropDay === day && "bg-selection-bg",
              )}
            >
              <span className="text-xs text-muted-foreground">
                {weekday.format(utc(day))}
              </span>
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-[var(--radius-circle)] text-sm font-semibold tabular-nums",
                  day === today.day && "bg-foreground text-background",
                )}
              >
                {dayNumber.format(utc(day))}
              </span>
            </div>
          ))}
          {allDay && (
            <>
              <span
                aria-hidden
                className="border-t border-[color:var(--border-hairline)]"
              />
              {days.map((day) => (
                <div
                  key={day}
                  data-day={day}
                  className={cn(
                    "flex max-h-32 min-h-9 min-w-0 flex-col gap-1 overflow-y-auto overscroll-contain border-t border-l border-[color:var(--border-hairline)] p-1",
                    dropDay === day && "bg-selection-bg",
                  )}
                >
                  {allDay(day)}
                </div>
              ))}
            </>
          )}
        </div>
        <div className={columnsClass}>
          <div aria-hidden>
            {HOURS.map((hour) => (
              <div
                key={hour}
                ref={hour === 0 ? hourCell : undefined}
                className="relative h-[var(--calendar-hour)] pr-2 text-right text-xs text-muted-foreground tabular-nums"
              >
                {hour > 0 && (
                  <span className="absolute top-0 right-2 -translate-y-1/2">
                    {clock(hour * 60)}
                  </span>
                )}
              </div>
            ))}
          </div>
          {days.map((day) => (
            <div
              key={day}
              data-day={day}
              ref={(el) => {
                if (el) columns.current.set(day, el);
                else columns.current.delete(day);
              }}
              onPointerDown={(e) => drag.pressColumn(day, e)}
              className="relative cursor-cell border-l border-[color:var(--border-hairline)]"
            >
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  aria-hidden
                  className="pointer-events-none h-[var(--calendar-hour)] border-t border-[color:var(--border-hairline)] first:border-t-0"
                />
              ))}
              <ol className="pointer-events-none absolute inset-0">
                {dayEvents(slots, day).map(({ event, mark, ...slot }) => (
                  <li
                    key={event ? event.call.id : mark.key}
                    className={cn(
                      "pointer-events-auto absolute px-0.5",
                      held(event ? event.call.id : mark.key) && "z-10",
                    )}
                    style={{
                      top: at(slot.start),
                      height: at(slot.end - slot.start),
                      left: `${(slot.column / slot.columns) * 100}%`,
                      width: `${100 / slot.columns}%`,
                    }}
                  >
                    {mark ? (
                      mark.node(
                        mark.moving && {
                          onPointerDown: (e) =>
                            drag.pressBlock(
                              {
                                id: mark.key,
                                day: slot.day,
                                start: slot.start,
                                end: slot.end,
                              },
                              e,
                            ),
                          onClick: (e) => {
                            if (drag.consumeDragClick()) e.preventDefault();
                          },
                          onKeyDown: mark.moving.onKeyDown,
                          dragging: held(mark.key),
                        },
                      )
                    ) : (
                      <GridEvent
                        event={event}
                        dragging={held(event.call.id)}
                        onPointerDown={(e) => {
                          if (event.editable)
                            drag.pressBlock(
                              {
                                id: event.call.id,
                                day: event.day,
                                start: event.start,
                                end: event.end,
                              },
                              e,
                            );
                        }}
                        onClick={(e) => {
                          if (!drag.consumeDragClick())
                            onOpen(event, e.currentTarget);
                        }}
                      />
                    )}
                  </li>
                ))}
              </ol>
              {preview?.kind === "draw" && preview.day === day && (
                <DrawnSlot preview={preview} />
              )}
              {day === today.day && (
                <div
                  role="img"
                  aria-label={t.now}
                  className="pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-selection"
                  style={{ top: at(today.minute) }}
                >
                  <span className="absolute top-1/2 -left-1 size-2 -translate-y-1/2 rounded-[var(--radius-circle)] bg-selection" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function GridEvent({
  event,
  dragging,
  onPointerDown,
  onClick,
}: {
  event: CalendarEvent;
  dragging: boolean;
  onPointerDown: (e: React.PointerEvent) => void;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      aria-label={eventLabel(event)}
      aria-haspopup="dialog"
      onPointerDown={onPointerDown}
      onClick={onClick}
      className={cn(
        eventClass(event),
        "relative h-full w-full",
        event.editable && "cursor-grab",
        dragging && HELD,
      )}
    >
      <EventContent event={event} />
      {event.editable && (
        <span
          data-resize
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1.5 cursor-ns-resize"
        />
      )}
    </button>
  );
}

/** The slot being drawn: where the new meeting will go. */
function DrawnSlot({ preview }: { preview: GridPreview }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0.5 z-10 rounded-md border border-selection bg-selection-bg px-2 py-1 text-xs font-medium text-selection"
      style={{
        top: at(preview.start),
        height: at(preview.end - preview.start),
      }}
    >
      {fr.calls.calendar.newSlot(
        fr.calls.calendar.timeRange(clock(preview.start), clock(preview.end)),
      )}
    </div>
  );
}
