"use client";

import { IconChevronLeft, IconChevronRight } from "nucleo-sharp-essential";

import { FilterChip } from "@/components/ui/filter-chip";
import { fieldLabelClass } from "@/components/ui/form-layout";
import { IconAction } from "@/components/ui/icon-action";
import { Input } from "@/components/ui/input";
import { TimingSign } from "@/components/ui/planche/board-legend";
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
 * One day of an action in J-n of its release: ‹ › a day, the J-n, and the
 * day itself in the app's date field (typed or chosen in the calendar),
 * written back in J-n by the code. Without a release day, the J-n alone.
 */
function DayStepper({
  label,
  value,
  min = OFFSET_BOUNDS.min,
  release,
  earlier,
  later,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  release: string | null;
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
      {release && (
        <Input
          type="date"
          aria-label={t.sheet.dayField(label)}
          className="w-auto min-w-40"
          value={addDays(release, value)}
          min={min > OFFSET_BOUNDS.min ? addDays(release, min) : undefined}
          onChange={(e) =>
            e.target.value &&
            onChange(clamp(dayOffset(e.target.value, release), min))
          }
        />
      )}
    </div>
  );
}

/**
 * The days of an action in its panel (Ibé 09/12/2026): its sort — échéance,
 * lancement, période — drawn as on the Planche, then its day (« Date »),
 * or for a period its start and its end, each in J-n or as a day. Changing
 * the start keeps the end unless it would come before; a new period runs a
 * week (DEFAULT_PERIOD_DAYS) until stretched. `timing` null: a panel that
 * does not write the sort (its day only, as before 12/12/2026).
 */
export function ActionDates({
  value,
  release,
  withTiming,
  onChange,
}: {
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
            // width and in the bottom sheet: narrower segments and signs.
            fill
            className="flex-nowrap [&_[data-segment]]:min-w-0 [&_[data-segment]]:px-1"
            options={TIMING_KINDS.map((k) => ({
              value: k,
              label: (
                <span className="flex min-w-0 items-center">
                  {/* The signs stick out of their box (the tick, the dot):
                      a margin of their own keeps the roll's clip from
                      cutting them. */}
                  <span className="flex p-1">
                    <TimingSign timing={k} small />
                  </span>
                  <span className="truncate">{t.timing[k]}</span>
                </span>
              ),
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
      <div className="flex flex-col gap-2">
        <span className={fieldLabelClass}>
          {period ? t.sheet.start : t.sheet.date}
        </span>
        {offset !== null ? (
          <DayStepper
            label={period ? t.sheet.start : t.sheet.date}
            value={offset}
            release={day}
            earlier={t.sheet.earlier}
            later={t.sheet.later}
            onChange={setStart}
          />
        ) : (
          <span className="text-[color:var(--text-secondary)]">{t.toDate}</span>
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
          <FilterChip pressed={offset === null} onClick={() => setStart(null)}>
            {t.toDate}
          </FilterChip>
        </div>
      </div>
      {period && offset !== null && (
        <div className="flex flex-col gap-2">
          <span className={fieldLabelClass}>{t.sheet.end}</span>
          <DayStepper
            label={t.sheet.end}
            value={end ?? offset}
            min={offset}
            release={day}
            earlier={t.sheet.endEarlier}
            later={t.sheet.endLater}
            onChange={(next) => onChange({ end: next })}
          />
        </div>
      )}
    </>
  );
}
