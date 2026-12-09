import { planche } from "@/lib/i18n/fr/planche";
import { dayOf, shortDay, shortWeekday } from "@/lib/ui/planche/days";
import type { BoardMode } from "@/lib/ui/planche/scale";
import { formatDay } from "@/lib/utils/day";

import type { BoardItem, BoardKinds, BoardLane } from "./model";

const t = planche;

/** What a card says of its day, and its whole name for a screen reader,
 * from its lane's release day (computed by the code). The frieze and the
 * phone's list say the same. */
export function cardTexts(lanes: BoardLane[], kinds: BoardKinds) {
  const laneOf = (key: string) => lanes.find((l) => l.key === key) ?? lanes[0];
  const dayOfItem = (item: BoardItem, offset: number) =>
    dayOf(laneOf(item.lane)?.date ?? null, offset);
  /** « J-7 », « J-7 · 28/11 », « J-7 · sam. 28/11 », « À dater ». */
  const when = (
    item: BoardItem,
    offset: number | null,
    mode: BoardMode | "tray",
  ) => {
    if (offset === null) return item.note ?? t.toDate;
    if (mode === "compact") return t.jn(offset);
    const day = dayOfItem(item, offset);
    return t.when(
      offset,
      day ? (mode === "close" ? shortWeekday(day) : shortDay(day)) : null,
    );
  };
  const labelOf = (item: BoardItem) => {
    const day = item.offset === null ? null : dayOfItem(item, item.offset);
    return t.cardLabel(
      item.name,
      kinds[item.type]?.label ?? "",
      item.offset === null
        ? (item.note ?? t.undated)
        : t.when(item.offset, day ? formatDay(day) : null),
      [
        item.state?.text,
        item.draft && t.draft,
        item.proposal && t.proposal,
        item.done && t.done,
      ]
        .filter(Boolean)
        .join(", "),
    );
  };
  return { laneOf, dayOfItem, when, labelOf };
}
