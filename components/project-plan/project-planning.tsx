"use client";

import { IconCalendarDays, IconRocket } from "nucleo-sharp-essential";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { usePlancheMoves } from "@/components/marketing/planche/use-planche-moves";
import { MARKETING_KINDS } from "@/components/marketing/planche/type-icons";
import { DealScheduleLine } from "@/components/projects/deal-schedule-line";
import { BoardNotice } from "@/components/ui/planche/board-notice";
import {
  fullName,
  type BoardItem,
  type BoardKinds,
  type BoardMove,
} from "@/components/ui/planche/model";
import { PlancheBoard } from "@/components/ui/planche/planche-board";
import { routes } from "@/lib/auth/redirects";
import { projectPlanning } from "@/lib/i18n/fr/project-planning";
import {
  lateDays,
  PLANNING_LINES,
  planningLines,
} from "@/lib/project-plan/milestones";
import type { PlanningData } from "@/lib/project-plan/planning";
import type { BoardView } from "@/lib/ui/planche/view";

import {
  boardItemOf,
  cardDay,
  dayAtOffset,
  markersOf,
  shortDayOf,
} from "./planning-board-model";
import { writeMove } from "./planning-moves";
import { PlanningSheet } from "./planning-sheet";

const t = projectPlanning;

const CARDS = {
  width: 188,
  row: 56,
  flip: true,
  label: 150,
  fitLast: true,
};

const KINDS: BoardKinds = {
  ...MARKETING_KINDS,
  ...Object.fromEntries(
    PLANNING_LINES.map((line) => [
      line,
      {
        label: t.lines[line],
        icon: line === "distribution" ? IconRocket : IconCalendarDays,
      },
    ]),
  ),
};

/**
 * The project's Planning on the Planche (proto of 02/01/2027, « Par
 * étape »): one lane per subject, its milestones counted, the shoot and the
 * release marked. A milestone opens its panel, a Marketing action its page;
 * what has a write moves (the actions; the accords and contracts of a
 * shoot), the rest stands.
 */
export function ProjectPlanning({
  projectId,
  data,
  view,
}: {
  projectId: string;
  data: PlanningData;
  view: BoardView | null;
}) {
  const { today, shootOn, releaseOn, schedule, cards } = data;
  const anchor = shootOn ?? releaseOn ?? today;
  const [openKey, setOpenKey] = useState<string | null>(null);
  const router = useRouter();
  const dates = schedule?.canEdit ? schedule.schedule : null;
  const byKey = new Map(cards.map((c) => [c.key, c]));
  const movable = (kind: string, action: boolean) =>
    action || (dates !== null && (kind === "accords" || kind === "contracts"));

  const lateOf = (kind: string) =>
    cards.some((c) => c.kind === kind && lateDays(c, today) > 0);

  const lines = planningLines(cards, today);
  const lanes = lines.map(({ line, late }) => ({
    key: line,
    name: t.lines[line],
    date: anchor,
    hideDate: true,
    late: late ? t.late(late) : undefined,
    href:
      line === "marketing"
        ? routes.projectMarketing(projectId)
        : data.lines[line]?.href,
  }));
  const base = cards.map((c) =>
    boardItemOf(c, anchor, today, movable(c.kind, Boolean(c.action))),
  );

  const write = (item: BoardItem, to: BoardMove) => {
    const card = byKey.get(item.key);
    if (!card || to.offset === null)
      return Promise.resolve({ ok: false as const, error: "" });
    return writeMove(projectId, card, dates, {
      day: dayAtOffset(anchor, to.offset),
      end: to.end != null ? dayAtOffset(anchor, to.end) : null,
    });
  };
  const dayText = (
    item: BoardItem,
    offset: number,
    mode: string,
    end: number | null | undefined,
  ) => {
    const card = byKey.get(item.key);
    const day = dayAtOffset(anchor, offset);
    if (!card || mode === "compact") return shortDayOf(day);
    return cardDay(
      card,
      day,
      end != null ? dayAtOffset(anchor, end) : null,
      today,
    );
  };
  const moves = usePlancheMoves({
    base,
    lanes,
    write,
    sayMove: (item, to) =>
      t.moved(
        fullName(item),
        to.offset === null ? "" : shortDayOf(dayAtOffset(anchor, to.offset)),
      ),
  });

  // The panel's milestones, in the order of the lines and their days.
  const milestones = lines.flatMap(({ line }) =>
    cards
      .filter((c) => c.line === line && !c.href)
      .sort((a, b) => a.day.localeCompare(b.day)),
  );
  return (
    <>
      <PlancheBoard
        title={t.title}
        heading={
          // The page already names itself: the shoot's dates, or nothing.
          schedule ? (
            <DealScheduleLine
              projectId={projectId}
              initial={schedule}
              schedule={schedule.schedule}
              canEdit={schedule.canEdit}
              late={{
                deals: lateOf("accords"),
                contracts: lateOf("contracts"),
              }}
            />
          ) : (
            <span />
          )
        }
        kinds={KINDS}
        lanes={lanes}
        items={moves.items}
        keepLane
        trayDrop={false}
        markers={markersOf(data, anchor)}
        cards={CARDS}
        dayText={dayText}
        tick={(j) => {
          const day = shortDayOf(dayAtOffset(anchor, j));
          return shootOn && j % 7 === 0
            ? { main: t.week(j / 7), sub: day }
            : { main: day };
        }}
        listBelowSm
        view={view}
        selectedKey={openKey}
        onOpen={(item) => {
          const href = byKey.get(item.key)?.href;
          if (href) router.push(href);
          else setOpenKey(item.key);
        }}
        onMove={moves.move}
        notice={
          moves.notice && (
            <BoardNotice text={moves.notice} onUndo={moves.undoNotice} />
          )
        }
      />
      <PlanningSheet
        cards={milestones}
        openKey={openKey}
        lines={data.lines}
        today={today}
        onOpen={setOpenKey}
      />
    </>
  );
}
