import { IconChevronLeft, IconChevronRight } from "nucleo-sharp-essential";

import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { ViewToggle } from "@/components/ui/view-toggle";
import { calendar } from "@/lib/i18n/fr/calendar";
import {
  CALENDAR_MODES,
  type CalendarMode,
  type CalendarPeriod,
} from "@/lib/utils/calendar-period";

const fr = { calendar };

const utc = (day: string) => new Date(`${day}T00:00:00Z`);
const rangeDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const monthDate = new Intl.DateTimeFormat("fr-FR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** « 5–11 octobre 2026 », « octobre 2026 ». */
export function periodLabel(period: CalendarPeriod): string {
  if (period.mode === "month") return monthDate.format(utc(period.date));
  return rangeDate.formatRange(
    utc(period.days[0]),
    utc(period.days[period.days.length - 1]),
  );
}

/**
 * A calendar's bar, as in Teams: « Aujourd'hui », previous and next
 * period, what is shown, and the period (Semaine, Mois). Every choice is a
 * link: the URL holds the view. The Calls and the Calendrier; Finance's
 * Planning shows months only and its own views in place of the period's
 * (`views`: Calendrier / Liste). Where the bar is, on the left; what it
 * shows (`summary`), then how it is shown, on the right, the views always
 * last before the main button (Sacha 30/11/2026: never against the title).
 * Its buttons are 40 px, as every toolbar's (16/11/2026).
 */
export function CalendarToolbar({
  period,
  hrefOf,
  modes = true,
  views,
  summary,
  action,
}: {
  period: CalendarPeriod;
  // The calendar's URL for a mode and a date (null: today).
  hrefOf: (mode: CalendarMode, date: string | null) => string;
  modes?: boolean;
  // The page's own views, in place of the period's (Semaine / Mois).
  views?: React.ComponentProps<typeof ViewToggle>;
  // What the period adds up to, on the right before the views.
  summary?: React.ReactNode;
  // The page's main button, last on the same line (the Calendrier's
  // « Nouveau call », Sacha 27/11/2026): no line of its own above.
  action?: React.ReactNode;
}) {
  const t = fr.calendar.period;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ViewLink
        href={hrefOf(period.mode, null)}
        className={buttonVariants({ variant: "outline", size: "default" })}
      >
        <ButtonRoll>{t.today}</ButtonRoll>
      </ViewLink>
      <ViewLink
        href={hrefOf(period.mode, period.previous)}
        aria-label={t.previous[period.mode]}
        className={buttonVariants({ variant: "ghost", size: "icon" })}
      >
        <IconChevronLeft aria-hidden />
      </ViewLink>
      <ViewLink
        href={hrefOf(period.mode, period.next)}
        aria-label={t.next[period.mode]}
        className={buttonVariants({ variant: "ghost", size: "icon" })}
      >
        <IconChevronRight aria-hidden />
      </ViewLink>
      <h2 className="text-lg font-semibold first-letter:uppercase">
        {periodLabel(period)}
      </h2>
      {(modes || views || summary || action) && (
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {summary && <div className="mr-2">{summary}</div>}
          {views ? (
            <ViewToggle {...views} />
          ) : (
            modes && (
            <ViewToggle
              label={t.modes.label}
              options={CALENDAR_MODES.map((mode) => ({
                href: hrefOf(mode, period.date),
                label: t.modes[mode],
                current: mode === period.mode,
              }))}
            />
            )
          )}
          {action}
        </div>
      )}
    </div>
  );
}
