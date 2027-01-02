import type { ReactNode } from "react";

import { offsetOf } from "@/lib/ui/planche/days";
import type { Geometry } from "@/lib/ui/planche/scale";

import { BoardLaneRow, TODAY_BAND } from "./board-lane";
import type { BoardItem, BoardLane, BoardMarker, BoardMove } from "./model";
import { spanOf, stackSpans, type Span } from "./spans";

/**
 * The lanes of the frieze: in each, its dated cards at their place by their
 * sort (spans.ts), stacked in rows so that none covers another (a period is
 * as long as it runs), « Aujourd'hui » kept free at the top, the guides of
 * a card being moved (its day, and a period's end).
 */
export function BoardLanes({
  lanes,
  items,
  geo,
  today,
  target,
  card,
  markers,
}: {
  lanes: BoardLane[];
  items: BoardItem[];
  geo: Geometry;
  today: string | null;
  // Where a card being moved or stretched would land.
  target: BoardMove | null;
  card: (item: BoardItem, span: Span, top: number) => ReactNode;
  markers?: BoardMarker[];
}) {
  return lanes.map((lane) => {
    const placed = items.flatMap((item) => {
      if (item.lane !== lane.key) return [];
      const span = spanOf(item, item.offset, item.end, geo);
      return span ? [{ item, span }] : [];
    });
    const { rows, count } = stackSpans(
      placed.map(({ item, span }) => ({
        key: item.key,
        left: span.left,
        width: span.width,
      })),
    );
    const now = today ? offsetOf(lane.date, today) : null;
    const here = target?.lane === lane.key ? target : null;
    return (
      <BoardLaneRow
        key={lane.key}
        lane={lane}
        geo={geo}
        rows={count}
        today={now}
        markers={markers}
        guide={here?.offset ?? null}
        guideEnd={here?.end ?? null}
      >
        {placed.map(({ item, span }) =>
          card(
            item,
            span,
            (rows.get(item.key) ?? 0) * geo.rowHeight +
              6 +
              (now !== null ? TODAY_BAND : 0),
          ),
        )}
      </BoardLaneRow>
    );
  });
}
