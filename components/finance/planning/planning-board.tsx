"use client";

import { IconChevronLeft } from "nucleo-sharp-essential";
import { useState } from "react";

import { SideSheet } from "@/components/ui/side-sheet";
import {
  MoveRecord,
  type MoveRecordData,
} from "@/components/finance/move-record";
import { EmptyNote } from "@/components/shell/empty-state";
import { Button } from "@/components/ui/button";
import type { PlanningDay, PlanningMove } from "@/lib/finance/planning";
import { financePlanning } from "@/lib/i18n/fr/finance-planning";

import {
  PlanningAdd,
  type PlanningAdding,
  type PlanningManage,
} from "./planning-add";
import { PlanningDaySheet } from "./planning-day-sheet";
import { dayName } from "./planning-format";
import { PlanningGrid } from "./planning-grid";
import { PlanningList } from "./planning-list";
import { usePlanningDrag } from "./use-planning-drag";

const t = financePlanning;

/**
 * Finance › Planning's month: the grid from `lg`, a list of the days with
 * moves below (a phone, no sideways scroll). A day opens in Finance's side
 * sheet; ↑ ↓ go to the day with moves before or after. A move, clicked in
 * the month or in its day, opens its own record in the same panel (its spend, its income), with a
 * way back to the day: the Planning is never left. `manage` (who writes
 * Finance, Ibé 30/11/2026): any day opens, to add an income or a spend on
 * it; a pill that may move is dragged to another day, or its date changed
 * from its record.
 */
export function PlanningBoard({
  monthName,
  cells,
  days: read,
  today,
  data,
  manage,
}: {
  // « novembre 2026 », for the screen readers' names.
  monthName: string;
  cells: string[];
  days: PlanningDay[];
  today: string;
  // What the moves' records are read from.
  data: MoveRecordData;
  manage?: PlanningManage;
}) {
  const drag = usePlanningDrag({ days: read, today, enabled: !!manage });
  const days = drag.days;
  const [adding, setAdding] = useState<PlanningAdding | null>(null);
  // The day stays drawn while the sheet closes.
  const [open, setOpen] = useState<{
    day: string;
    move: string | null;
    shown: boolean;
  } | null>(null);
  // The move whose record the panel shows instead of the day.
  const [record, setRecord] = useState<PlanningMove | null>(null);
  // ↑ ↓ go through the days with moves, and the empty day opened to add.
  const active = days.filter(
    (d) => d.moves.length > 0 || (manage && d.day === open?.day),
  );
  const index = open ? active.findIndex((d) => d.day === open.day) : -1;
  const shown = index >= 0 ? active[index] : null;
  const close = () => setOpen((o) => o && { ...o, shown: false });
  // A move clicked opens its own record (Sacha 16/12/2026: a click on a
  // spend selects it, not its day), « back » going to its day.
  const onOpen = (day: string, move: string | null) => {
    const clicked = move
      ? days.find((d) => d.day === day)?.moves.find((m) => m.key === move)
      : undefined;
    setRecord(clicked ?? null);
    setOpen({ day, move, shown: true });
  };

  return (
    <>
      <div className="hidden lg:block">
        <PlanningGrid
          label={t.grid(monthName)}
          cells={cells}
          days={days}
          today={today}
          canAdd={!!manage}
          drag={drag}
          onOpen={onOpen}
        />
      </div>
      <div className="lg:hidden">
        {days.every((d) => d.moves.length === 0) ? (
          <EmptyNote>{t.empty}</EmptyNote>
        ) : (
          <PlanningList
            label={t.list(monthName)}
            days={days.filter((d) => d.moves.length > 0)}
            today={today}
            onOpen={onOpen}
          />
        )}
      </div>
      <SideSheet
        open={shown !== null && Boolean(open?.shown)}
        onClose={close}
        title={record ? record.label : shown ? dayName(shown.day) : ""}
        index={record ? 0 : Math.max(index, 0)}
        total={record ? 1 : active.length}
        onMove={(to) => onOpen(active[to].day, null)}
      >
        {shown &&
          (record ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="-mt-2 -ml-2 self-start"
                onClick={() => setRecord(null)}
              >
                <IconChevronLeft aria-hidden data-icon="inline-start" />
                {t.record.back}
              </Button>
              <MoveRecord
                key={record.key}
                move={{
                  target: record.target,
                  label: record.label,
                  direction: record.direction,
                  cents: record.cents,
                  eyebrow: t.origins[record.origin],
                }}
                data={data}
                changeDate={!!manage && record.movable}
              />
            </>
          ) : (
            <PlanningDaySheet
              day={shown}
              focus={open?.move ?? null}
              onOpenMove={setRecord}
              onAdd={
                manage &&
                ((kind) => {
                  close();
                  setAdding({ kind, day: shown.day, open: true });
                })
              }
            />
          ))}
      </SideSheet>
      {manage && (
        <PlanningAdd
          adding={adding}
          today={today}
          manage={manage}
          targets={data.targets}
          onClose={() => setAdding((a) => a && { ...a, open: false })}
        />
      )}
    </>
  );
}
