"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";

import { planche } from "@/lib/i18n/fr/planche";
import { offsetOf } from "@/lib/ui/planche/days";
import {
  GHOST_WIDTH,
  OFFSET_BOUNDS,
  stepDay,
  xOf,
} from "@/lib/ui/planche/scale";
import { stackRows } from "@/lib/ui/planche/stack";
import type { BoardView } from "@/lib/ui/planche/view";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { BoardCard } from "./board-card";
import { BoardList } from "./board-list";
import { cardTexts } from "./card-text";
import { BoardAxis, BoardLaneRow, TODAY_BAND } from "./board-lane";
import { BoardTray } from "./board-tray";
import type { BoardItem, BoardKinds, BoardLane, BoardMove } from "./model";
import { useBoardDrag } from "./use-board-drag";
import { useBoardView } from "./use-board-view";
import { useBoardZoom } from "./use-board-zoom";

const t = planche;

/** A card's id, for the focus to come back to it. */
export const cardId = (key: string) => `planche-${key}`;

/**
 * La Planche (proto briefs-moins-algo.html, « Planche 3 », Sacha 04/12/2026):
 * the rétroplanning on an axis in J-n, one lane per release, the actions at
 * their day, « À dater » for the others, J marked; its scale changed by a
 * drag on the axis of the days, pinched or keyed; « Planning » or « Liste »
 * (Sacha 04/12/2026), kept in the address. The same board for writing the plan (the Brief: a card
 * opens its panel, moves by dragging or the arrows) and following it (the
 * Marketing page: a card opens its page and says where it stands).
 */
export function PlancheBoard({
  title,
  kinds,
  lanes,
  items,
  today = null,
  onOpen,
  onMove,
  selectedKey = null,
  action,
  footer,
  listBelowSm = false,
  view: asked = null,
  notice,
  trayDrop = true,
}: {
  // « Rétroplanning », « Échéances ».
  title: string;
  // The name and icon of each kind of card (BoardItem.type).
  kinds: BoardKinds;
  lanes: BoardLane[];
  items: BoardItem[];
  // The Marketing page: « Aujourd'hui » in each lane.
  today?: string | null;
  // The Brief: a card opens its panel; without, a card opens its `href`.
  onOpen?: (item: BoardItem) => void;
  onMove?: (item: BoardItem, to: BoardMove) => void;
  selectedKey?: string | null;
  // Beside the scale (« + Action »).
  action?: ReactNode;
  // Under « À dater » (what is missing, said at the sending).
  footer?: ReactNode;
  // Following the plan (the Marketing page): under 640 px, the same cards
  // in a list by dates (`BoardList`), no axis (docs/DESIGN.md, « La Planche »).
  listBelowSm?: boolean;
  // The view asked in the address (?vue=), else the screen's default.
  view?: BoardView | null;
  // Beside the title: what a move did, with « Annuler » (never over the
  // panel's buttons, as a toast would be).
  notice?: ReactNode;
  // A card may be dropped in « À dater » (an action); false: what has a day
  // keeps one (a deadline of the Cadrage), the bin shows only when not empty.
  trayDrop?: boolean;
}) {
  const tray = useRef<HTMLDivElement>(null);
  const offsets = items.flatMap((i) => (i.offset === null ? [] : [i.offset]));
  const { chosen, narrow, choose } = useBoardView(asked);
  // No view asked on the Marketing page: the frieze, a list on a phone, both
  // drawn and one hidden by CSS (no jump while it hydrates).
  const auto = listBelowSm && chosen === null;
  const shown: BoardView =
    chosen ?? (listBelowSm && narrow ? "list" : "planning");
  const { frame, geo, fit, zoomed, onKeyDown, axisHandlers } = useBoardZoom(
    offsets,
    items.some((i) => i.href !== undefined || i.follow === true),
  );
  const { drag, begin, swallowClick } = useBoardDrag({
    enabled: Boolean(onMove),
    frame,
    tray,
    geo,
    onDrop: (item, to) => onMove?.(item, to),
  });
  const { when, labelOf } = cardTexts(lanes, kinds);
  const open = (item: BoardItem) =>
    onOpen &&
    (() => {
      if (!swallowClick()) onOpen(item);
    });
  const keys = (item: BoardItem) => (e: KeyboardEvent<HTMLElement>) => {
    if (!onMove || !item.movable || item.offset === null) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    onMove(item, {
      lane: item.lane,
      offset: stepDay(
        item.offset,
        e.key === "ArrowRight" ? 1 : -1,
        e.shiftKey,
        OFFSET_BOUNDS,
      ),
    });
  };
  const card = (
    item: BoardItem,
    placed: { left: number; top: number } | null,
  ) => (
    <BoardCard
      key={item.key}
      id={cardId(item.key)}
      item={item}
      kind={kinds[item.type]}
      mode={placed ? geo.mode : "normal"}
      placed={placed !== null}
      style={
        placed
          ? { left: placed.left, top: placed.top, width: geo.cardWidth }
          : undefined
      }
      // The large view says the J-n only (the state's colour is a dot).
      sub={
        placed && geo.mode === "compact"
          ? when(item, item.offset, "compact")
          : (item.state?.text ??
            when(item, item.offset, placed ? geo.mode : "tray"))
      }
      label={labelOf(item)}
      selected={item.key === selectedKey}
      lifted={drag?.key === item.key}
      onOpen={open(item)}
      onPointerDown={onMove ? (e) => begin(item, e) : undefined}
      onKeyDown={keys(item)}
    />
  );
  const dragged = drag ? items.find((i) => i.key === drag.key) : null;
  const single = lanes.length === 1 ? (lanes[0]?.date ?? null) : null;
  const planning = chosen === "planning" || chosen === null;
  const list = chosen === "list" || auto;
  return (
    <section aria-label={title} className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h2 className="text-[length:var(--type-body-md)] font-semibold">
            {title}
          </h2>
          {notice}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {planning && zoomed && (
            <Button
              size="sm"
              variant="outline"
              className={cn(auto && "max-sm:hidden")}
              onClick={fit}
            >
              {t.zoom.fit}
            </Button>
          )}
          <SegmentedControl
            aria-label={t.views.label}
            options={[
              { value: "planning", label: t.views.planning },
              { value: "list", label: t.views.list },
            ]}
            value={shown}
            onChange={(v) => v && choose(v)}
          />
          {action}
        </div>
      </div>
      {list && (
        <BoardList
          lanes={lanes}
          items={items}
          kinds={kinds}
          today={today}
          onOpen={onOpen}
          selectedKey={selectedKey}
          cardIds={!auto}
          className={cn(auto && "sm:hidden")}
        />
      )}
      {planning && (
        <div
          className={cn("flex min-w-0 flex-col gap-3", auto && "max-sm:hidden")}
        >
          <div
            ref={frame}
            tabIndex={0}
            role="region"
            aria-label={title}
            aria-keyshortcuts="+ - 0"
            onKeyDown={onKeyDown}
            className="touch-pan-x touch-pan-y overflow-x-auto overscroll-x-contain rounded-xl border border-[color:var(--border-hairline)] bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-ring)]"
          >
            <div className="relative pt-1" style={{ width: geo.width }}>
              {lanes.map((lane) => {
                const dated = items.filter(
                  (i) => i.lane === lane.key && i.offset !== null,
                );
                const lefts = dated.map((i) => ({
                  key: i.key,
                  left: xOf(i.offset as number, geo) - geo.anchor,
                }));
                const { rows, count } = stackRows(lefts, geo.cardWidth);
                return (
                  <BoardLaneRow
                    key={lane.key}
                    lane={lane}
                    geo={geo}
                    rows={count}
                    today={today ? offsetOf(lane.date, today) : null}
                    guide={
                      drag?.target?.lane === lane.key
                        ? drag.target.offset
                        : null
                    }
                  >
                    {lefts.map(({ key, left }) => {
                      const item = dated.find(
                        (i) => i.key === key,
                      ) as BoardItem;
                      return card(item, {
                        left,
                        top:
                          (rows.get(key) ?? 0) * geo.rowHeight +
                          6 +
                          (today && offsetOf(lane.date, today) !== null
                            ? TODAY_BAND
                            : 0),
                      });
                    })}
                  </BoardLaneRow>
                );
              })}
              <BoardAxis
                geo={geo}
                releaseDay={single}
                handlers={axisHandlers}
              />
            </div>
          </div>
          <BoardTray
            ref={tray}
            items={items.filter((i) => i.offset === null)}
            interactive={Boolean(onOpen || items.some((i) => i.href))}
            droppable={Boolean(onMove) && trayDrop}
            over={drag?.target?.offset === null && drag.target !== null}
            card={(item) => card(item, null)}
          />
        </div>
      )}
      {footer}
      {drag && dragged && (
        <BoardCard
          ghost
          item={dragged}
          kind={kinds[dragged.type]}
          mode={
            drag.target && drag.target.offset !== null ? geo.mode : "normal"
          }
          label=""
          sub={
            drag.target
              ? drag.target.offset === null
                ? t.toDate
                : when(
                    { ...dragged, lane: drag.target.lane },
                    drag.target.offset,
                    "close",
                  )
              : when(dragged, dragged.offset, geo.mode)
          }
          style={{
            // Wider than the card, centred on the same day.
            left:
              drag.left - (Math.max(drag.width, GHOST_WIDTH) - drag.width) / 2,
            top: drag.top,
            width: Math.max(drag.width, GHOST_WIDTH),
          }}
        />
      )}
    </section>
  );
}
