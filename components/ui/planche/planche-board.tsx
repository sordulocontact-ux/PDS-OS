"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";

import { planche } from "@/lib/i18n/fr/planche";
import type { BoardCards } from "@/lib/ui/planche/scale";
import type { BoardView } from "@/lib/ui/planche/view";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { BoardCard } from "./board-card";
import { BoardAxis, BoardMarkers } from "./board-lane";
import { BoardLanes } from "./board-lanes";
import { BoardLegend } from "./board-legend";
import { BoardList } from "./board-list";
import { BoardTray } from "./board-tray";
import { cardTexts } from "./card-text";
import type {
  BoardDayText,
  BoardItem,
  BoardKinds,
  BoardLane,
  BoardMarker,
  BoardMove,
} from "./model";
import {
  boardOffsets,
  ghostBox,
  keyMove,
  PERIOD_ICON_ONLY,
  type Span,
} from "./spans";
import { useBoardDrag } from "./use-board-drag";
import { usePeriodResize } from "./use-period-resize";
import { useRevealCard } from "./use-reveal-card";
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
 * Marketing page: a card opens its page and says where it stands). A card
 * with a sort (12/12/2026) says it by its shape — a deadline ends on its
 * day, a launch starts on it, a period runs over its days and is stretched
 * by its grips or Alt + arrows —, with three signs under the frieze.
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
  keepLane = false,
  laneFooter,
  heading,
  markers,
  tick,
  dayText,
  cards,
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
  // Beside the scale (« + Action »), at the height of « Planning | Liste »
  // (a default-size button, Sacha 17/12/2026).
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
  // A dragged card stays in its lane (each lane is a thing of its own).
  keepLane?: boolean;
  // A gesture under the lanes, in the frame and under the list.
  laneFooter?: ReactNode;
  // Said at the left of the bar instead of the title (the Planning, whose
  // page already names it).
  heading?: ReactNode;
  // Days marked across the lanes, named above them (they replace `today`).
  markers?: BoardMarker[];
  // The axis and the cards say days in their own words (not J-n).
  tick?: (j: number) => { main: string; sub?: string };
  dayText?: BoardDayText;
  cards?: BoardCards;
}) {
  const tray = useRef<HTMLDivElement>(null);
  const offsets = [
    ...boardOffsets(items),
    ...(markers ?? []).map((m) => m.offset),
  ];
  const { chosen, narrow, choose } = useBoardView(asked);
  // No view asked on the Marketing page: the frieze, a list on a phone, both
  // drawn and one hidden by CSS (no jump while it hydrates).
  const auto = listBelowSm && chosen === null;
  const shown: BoardView =
    chosen ?? (listBelowSm && narrow ? "list" : "planning");
  const { frame, geo, fit, zoomed, onKeyDown, axisHandlers } = useBoardZoom(
    offsets,
    items.some((i) => i.href !== undefined || i.follow === true),
    cards && {
      ...cards,
      lastStart: cards.fitLast
        ? items.reduce<number | undefined>(
            (last, i) =>
              i.timing === "launch" && i.offset !== null
                ? Math.max(i.offset, last ?? i.offset)
                : last,
            undefined,
          )
        : undefined,
    },
  );
  const { drag, begin, swallowClick } = useBoardDrag({
    enabled: Boolean(onMove),
    frame,
    tray,
    geo,
    keepLane,
    onDrop: (item, to) => onMove?.(item, to),
  });
  const resize = usePeriodResize({
    geo,
    onDone: (item, to) => onMove?.(item, to),
  });
  const stretch = resize.stretch;
  // A period being stretched is drawn at its new days while held.
  const shownItems = stretch
    ? items.map((i) =>
        i.key === stretch.key
          ? { ...i, offset: stretch.offset, end: stretch.end }
          : i,
      )
    : items;
  // The card whose panel is open stays in sight, the panel narrowing the
  // board or its days changing.
  const chosenItem = selectedKey
    ? shownItems.find((i) => i.key === selectedKey)
    : undefined;
  useRevealCard(
    frame,
    chosenItem ? cardId(chosenItem.key) : null,
    chosenItem
      ? `${chosenItem.lane}:${chosenItem.offset}:${chosenItem.end}:${geo.px}`
      : "",
    geo.label,
  );
  const { when, labelOf } = cardTexts(lanes, kinds, dayText);
  const open = (item: BoardItem) =>
    onOpen &&
    (() => {
      if (!swallowClick() && !resize.swallowClick()) onOpen(item);
    });
  const keys = (item: BoardItem) => (e: KeyboardEvent<HTMLElement>) => {
    if (!onMove || !item.movable) return;
    const to = keyMove(item, e.key, e.altKey, e.shiftKey);
    if (!to) return;
    e.preventDefault();
    onMove(item, to);
  };
  const card = (
    item: BoardItem,
    placed: { span: Span; top: number } | null,
  ) => (
    <BoardCard
      key={item.key}
      id={cardId(item.key)}
      item={item}
      kind={kinds[item.type]}
      mode={placed ? geo.mode : "normal"}
      placed={placed !== null}
      iconOnly={
        placed !== null &&
        item.timing === "period" &&
        placed.span.width < PERIOD_ICON_ONLY
      }
      onStretch={
        onMove && item.movable && item.timing === "period"
          ? (edge, e) => resize.begin(item, edge, e)
          : undefined
      }
      style={
        placed
          ? {
              left: placed.span.left,
              top: placed.top,
              width: placed.span.width,
            }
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
      flipped={placed?.span.flipped}
    />
  );
  const dragged = drag ? items.find((i) => i.key === drag.key) : null;
  const target: BoardMove | null =
    drag?.target ??
    (stretch
      ? {
          lane: items.find((i) => i.key === stretch.key)?.lane ?? "",
          offset: stretch.offset,
          end: stretch.end,
        }
      : null);
  const single = lanes.length === 1 ? (lanes[0]?.date ?? null) : null;
  const planning = chosen === "planning" || chosen === null;
  const list = chosen === "list" || auto;
  return (
    <section aria-label={title} className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          {heading ?? (
            <h2 className="text-[length:var(--type-body-md)] font-semibold">
              {title}
            </h2>
          )}
          {notice}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {planning && zoomed && (
            <Button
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
          footer={laneFooter}
          dayText={dayText}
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
            <div className="relative pt-1" style={{ width: geo.width + (geo.label ?? 0) }}>
              {markers && <BoardMarkers markers={markers} geo={geo} />}
              <BoardLanes
                markers={markers}
                lanes={lanes}
                items={shownItems}
                geo={geo}
                today={today}
                target={target}
                card={(item, span, top) => card(item, { span, top })}
              />
              {laneFooter && (
                <div className="border-t border-[color:var(--border-hairline)]">
                  <div className="sticky left-0 w-max px-4 py-2">
                    {laneFooter}
                  </div>
                </div>
              )}
              <BoardAxis
                geo={geo}
                releaseDay={single}
                handlers={axisHandlers}
                tick={tick}
              />
            </div>
          </div>
          {items.some((i) => i.timing) && (
            <BoardLegend className="justify-end" />
          )}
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
                    drag.target.end,
                  )
              : when(dragged, dragged.offset, geo.mode)
          }
          style={ghostBox(dragged, drag)}
        />
      )}
    </section>
  );
}
