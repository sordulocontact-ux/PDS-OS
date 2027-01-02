"use client";

import { useCalendarCreator } from "@/components/calendar/calendar-creator";
import { useCalendarMoves } from "@/components/calendar/use-calendar-moves";
import { ViewLink } from "@/components/ui/view-link";
import type { CalendarItem } from "@/lib/calendar/items";
import { calendar } from "@/lib/i18n/fr/calendar";
import { cn } from "@/lib/utils";

import { CalendarEntry, longDayOf } from "./calendar-item";

const fr = { calendar };

// Dates listed in a month's day before « n autres ».
const SHOWN = 3;

const weekday = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  timeZone: "UTC",
});

const focusRing =
  "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

/** The day's number, ink on today; in a month, opens the day's week. */
function DayNumber({
  day,
  today,
  muted = false,
  href,
}: {
  day: string;
  today: string;
  muted?: boolean;
  href?: string;
}) {
  const className = cn(
    "flex size-7 items-center justify-center self-start rounded-[var(--radius-circle)] text-[length:var(--type-micro)] font-semibold tabular-nums",
    muted && "text-muted-foreground",
    day === today && "bg-foreground text-background",
  );
  if (!href)
    return (
      <span
        aria-current={day === today ? "date" : undefined}
        className={className}
      >
        {Number(day.slice(8))}
      </span>
    );
  return (
    <ViewLink
      href={href}
      aria-label={longDayOf(day)}
      aria-current={day === today ? "date" : undefined}
      className={cn(
        className,
        focusRing,
        day !== today &&
          "[@media(hover:hover)]:hover:bg-[var(--control-bg-hover)]",
      )}
    >
      {Number(day.slice(8))}
    </ViewLink>
  );
}

/** A day's first dates; the one held is always among them (it would hide in
 * « n autres » on a full day, and the hand would lose it). */
function visibleOf(own: CalendarItem[], heldKey: string | null) {
  const shown = own.slice(0, SHOWN);
  const held = heldKey ? own.find((item) => item.key === heldKey) : undefined;
  if (held && !shown.includes(held)) shown[SHOWN - 1] = held;
  return shown;
}

type BoardProps = {
  days: string[];
  items: CalendarItem[];
  today: string;
};

const frame =
  "overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card";

function Weekdays({ days }: { days: string[] }) {
  return (
    <div
      aria-hidden
      className="grid grid-cols-7 border-b border-[color:var(--border-hairline)]"
    >
      {days.slice(0, 7).map((day) => (
        <span
          key={day}
          className="py-2 text-center text-[length:var(--type-micro)] text-muted-foreground first-letter:uppercase"
        >
          {weekday.format(new Date(`${day}T00:00:00Z`))}
        </span>
      ))}
    </div>
  );
}

/**
 * The month as in the Calls: whole weeks, the other months' days quieter,
 * three dates a day then « n autres », which opens the day's week. A call, a
 * session or a task of no workflow can be dragged to another day (today or
 * later); the other dates have no hand and stay. A click on the free part of a
 * day offers what to create on it (`useCalendarCreator`); never the end of a
 * drag, never a date.
 */
export function CalendarMonth({
  days,
  month,
  items,
  today,
  weekHrefs,
}: BoardProps & {
  // "YYYY-MM": the month read.
  month: string;
  // The week view around a day (its number, « n autres »).
  // The week view of each day drawn.
  weekHrefs: Record<string, string>;
}) {
  const t = fr.calendar.page;
  const moves = useCalendarMoves(items, today);
  const creator = useCalendarCreator();
  return (
    <div className={cn(frame, moves.dropDay && "cursor-grabbing select-none")}>
      <Weekdays days={days} />
      <ol className="grid grid-cols-7">
        {days.map((day) => {
          const own = moves.shown.filter((item) => item.day === day);
          const outside = !day.startsWith(month);
          return (
            <li
              key={day}
              data-day={day}
              // A pointer shortcut; the page's « Nouveau » creates by keyboard.
              onClick={(e) => {
                if (e.target !== e.currentTarget || moves.consumeClick())
                  return;
                creator.open({ day, start: null, end: null });
              }}
              className={cn(
                "flex min-h-28 min-w-0 flex-col gap-1 border-t border-l border-[color:var(--border-hairline)] p-1.5 [&:nth-child(-n+7)]:border-t-0 [&:nth-child(7n+1)]:border-l-0",
                !moves.dropDay && "cursor-cell",
                outside && "bg-[var(--surface-soft)]",
                moves.dropDay === day && "bg-selection-bg",
              )}
            >
              <DayNumber
                day={day}
                today={today}
                muted={outside}
                href={weekHrefs[day] ?? ""}
              />
              {visibleOf(own, moves.heldKey).map((item) => (
                <CalendarEntry
                  key={item.key}
                  item={item}
                  past={day < today}
                  compact
                  move={moves.entry(item)}
                />
              ))}
              {own.length > SHOWN && (
                <ViewLink
                  href={weekHrefs[day] ?? ""}
                  className={cn(
                    "self-start rounded-sm px-1 text-[length:var(--type-micro)] font-medium text-muted-foreground [@media(hover:hover)]:hover:text-foreground",
                    focusRing,
                  )}
                >
                  {t.more(own.length - SHOWN)}
                </ViewLink>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
