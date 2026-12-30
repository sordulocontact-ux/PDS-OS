"use client";

import { IconChevronLeft, IconChevronRight } from "nucleo-sharp-essential";
import { useId } from "react";

import { FilterChip } from "@/components/ui/filter-chip";
import { fieldLabelClass } from "@/components/ui/form-layout";
import { IconAction } from "@/components/ui/icon-action";
import { Input } from "@/components/ui/input";
import type { BoardLane } from "@/components/ui/planche/model";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import {
  endAfter,
  TIMING_KINDS,
  type TimingKind,
} from "@/lib/marketing/planche/types";
import { addDays, dayOffset } from "@/lib/strategy/calendar";
import { OFFSET_BOUNDS, stepDay } from "@/lib/ui/planche/scale";

const t = marketingPlanche;
const SHORTCUTS = [-28, -21, -14, -7, -3, 0, 7];
const clamp = (n: number, min: number = OFFSET_BOUNDS.min) =>
  Math.max(min, Math.min(OFFSET_BOUNDS.max, n));

/** The days an action of the panel holds (PanelValues). */
export type DatesValue = {
  offset: number | null;
  end: number | null;
  timing: TimingKind;
};

/**
 * One day of an action in J-n, for a release without a day: ‹ › a day and
 * the J-n (there is no day to show it as). With a release day, the date
 * field alone (DayField).
 */
function DayStepper({
  value,
  min = OFFSET_BOUNDS.min,
  earlier,
  later,
  onChange,
}: {
  value: number;
  min?: number;
  earlier: string;
  later: string;
  onChange: (offset: number) => void;
}) {
  const step = (dir: -1 | 1) =>
    onChange(Math.max(min, stepDay(value, dir, false, OFFSET_BOUNDS)));
  return (
    <div className="flex flex-wrap items-center gap-2">
      <IconAction
        label={earlier}
        icon={IconChevronLeft}
        size="icon-sm"
        onClick={() => step(-1)}
      />
      <span className="min-w-14 text-center font-[550] tabular-nums">
        {t.jn(value)}
      </span>
      <IconAction
        label={later}
        icon={IconChevronRight}
        size="icon-sm"
        onClick={() => step(1)}
      />
    </div>
  );
}

/**
 * One day of an action as the app's date field alone (Sacha 16/12/2026:
 * « mets que le sélecteur de date et c'est tout »), typed or chosen in its
 * calendar, written back in J-n of its release by the code. Empty reads
 * « À dater »; « Effacer » in the calendar (or the text erased) takes the
 * day off, unless `required` (a period's end: it follows its start).
 */
function DayField({
  label,
  value,
  min = OFFSET_BOUNDS.min,
  release,
  required = false,
  notBefore,
  onChange,
}: {
  label: string;
  value: number | null;
  min?: number;
  release: string;
  required?: boolean;
  // The calendar's first day ("YYYY-MM-DD"), when later than `min`. A day
  // typed before it is refused at « Enregistrer », never rewritten.
  notBefore?: string;
  onChange: (offset: number | null) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={fieldLabelClass}>
        {label}
      </label>
      <Input
        id={id}
        type="date"
        className="max-w-56"
        placeholder={t.toDate}
        required={required}
        value={value === null ? "" : addDays(release, value)}
        min={
          notBefore && notBefore > addDays(release, min)
            ? notBefore
            : addDays(release, min)
        }
        max={addDays(release, OFFSET_BOUNDS.max)}
        onChange={(e) => {
          if (e.target.value)
            return onChange(clamp(dayOffset(e.target.value, release), min));
          if (!required) onChange(null);
        }}
      />
    </div>
  );
}

/**
 * The days of an action in its panel (Ibé 09/12/2026): its sort — échéance,
 * lancement, période — in words (Sacha 16/12/2026: no drawn signs here, the
 * legend under the Planche keeps them), then its day (« Date »), or for a
 * period its start and its end, each in the date field alone (empty = « À
 * dater »). Changing the start keeps the end unless it would come before; a
 * new period runs a week (DEFAULT_PERIOD_DAYS) until stretched. A release
 * without a day: the J-n, its arrows and its shortcuts, as before. `timing`
 * null: a panel that does not write the sort (its day only, as before
 * 12/12/2026).
 */
export function ActionDates({
  value,
  release,
  withTiming,
  notBefore,
  onChange,
}: {
  // Today, for an action written for the first time (born.ts).
  notBefore?: string;
  value: DatesValue;
  release: BoardLane | undefined;
  withTiming: boolean;
  onChange: (next: Partial<DatesValue>) => void;
}) {
  const { offset, end, timing } = value;
  const period = timing === "period";
  const day = release?.date ?? null;
  const setStart = (next: number | null) =>
    onChange(
      period ? { offset: next, end: endAfter(next, end) } : { offset: next },
    );
  return (
    <>
      {withTiming && (
        <div className="flex flex-col gap-1.5">
          <span className={fieldLabelClass}>{t.sheet.timing}</span>
          <SegmentedControl
            aria-label={t.sheet.timing}
            // The three on one line, at equal width, in the panel at its
            // width and in the bottom sheet.
            fill
            className="flex-nowrap [&_[data-segment]]:min-w-0"
            options={TIMING_KINDS.map((k) => ({
              value: k,
              label: <span className="truncate">{t.timing[k]}</span>,
            }))}
            value={timing}
            onChange={(next) =>
              next &&
              onChange({
                timing: next,
                end: next === "period" ? endAfter(offset, null) : null,
              })
            }
          />
        </div>
      )}
      {day ? (
        <>
          <DayField
            label={period ? t.sheet.start : t.sheet.date}
            value={offset}
            release={day}
            notBefore={notBefore}
            onChange={setStart}
          />
          {period && offset !== null && (
            <DayField
              label={t.sheet.end}
              value={end ?? offset}
              min={offset}
              release={day}
              required
              notBefore={notBefore}
              onChange={(next) => next !== null && onChange({ end: next })}
            />
          )}
        </>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <span className={fieldLabelClass}>
              {period ? t.sheet.start : t.sheet.date}
            </span>
            {offset !== null ? (
              <DayStepper
                value={offset}
                earlier={t.sheet.earlier}
                later={t.sheet.later}
                onChange={setStart}
              />
            ) : (
              <span className="text-[color:var(--text-secondary)]">
                {t.toDate}
              </span>
            )}
            <div className="flex flex-wrap gap-1.5">
              {SHORTCUTS.map((j) => (
                <FilterChip
                  key={j}
                  pressed={offset === j}
                  onClick={() => setStart(j)}
                >
                  {t.jn(j)}
                </FilterChip>
              ))}
              <FilterChip
                pressed={offset === null}
                onClick={() => setStart(null)}
              >
                {t.toDate}
              </FilterChip>
            </div>
          </div>
          {period && offset !== null && (
            <div className="flex flex-col gap-2">
              <span className={fieldLabelClass}>{t.sheet.end}</span>
              <DayStepper
                value={end ?? offset}
                min={offset}
                earlier={t.sheet.endEarlier}
                later={t.sheet.endLater}
                onChange={(next) => onChange({ end: next })}
              />
            </div>
          )}
        </>
      )}
    </>
  );
}
