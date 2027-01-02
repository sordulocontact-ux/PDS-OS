import { planche } from "@/lib/i18n/fr/planche";
import { dayOf, shortDay, shortWeekday } from "@/lib/ui/planche/days";
import type { BoardMode } from "@/lib/ui/planche/scale";
import { formatDay } from "@/lib/utils/day";

import {
  fullName,
  type BoardDayText,
  type BoardItem,
  type BoardKinds,
  type BoardLane,
} from "./model";

const t = planche;

/** What a card says of its day, and its whole name for a screen reader,
 * from its lane's release day (computed by the code). The frieze and the
 * phone's list say the same; a card with a sort says it in words in the
 * list and aloud (« échéance J-7 · sam. 28/11 », « du 10 au 20 déc. »),
 * by its shape on the frieze. */
export function cardTexts(
  lanes: BoardLane[],
  kinds: BoardKinds,
  dayText?: BoardDayText,
) {
  const laneOf = (key: string) => lanes.find((l) => l.key === key) ?? lanes[0];
  const dayOfItem = (item: BoardItem, offset: number) =>
    dayOf(laneOf(item.lane)?.date ?? null, offset);
  /** A period from `offset` to `end`: in J-n, or in days when known. */
  const spanOf = (item: BoardItem, offset: number, end: number, words: boolean) => {
    const from = dayOfItem(item, offset);
    const to = dayOfItem(item, end);
    if (!words) return t.spanJn(offset, end);
    return from && to ? t.span(from, to) : t.spanJnWords(offset, end);
  };
  /** « J-7 », « J-7 · 28/11 », « J-7 · sam. 28/11 », « À dater »; a period
   * « J-14 → J-4 » (with its days in the close view); `row`: the list's
   * words, its sort first. */
  const when = (
    item: BoardItem,
    offset: number | null,
    mode: BoardMode | "tray" | "row",
    end: number | null | undefined = item.end,
  ) => {
    if (offset === null) return item.note ?? t.toDate;
    if (dayText) return dayText(item, offset, mode, end);
    if (item.timing === "period" && end != null) {
      if (mode === "row")
        return `${spanOf(item, offset, end, true)} · ${t.spanJn(offset, end)}`;
      const jn = spanOf(item, offset, end, false);
      return mode === "close" && dayOfItem(item, offset)
        ? `${jn} · ${spanOf(item, offset, end, true)}`
        : jn;
    }
    if (mode === "compact") return t.jn(offset);
    const day = dayOfItem(item, offset);
    const text = t.when(
      offset,
      day ? (mode === "close" || mode === "row" ? shortWeekday(day) : shortDay(day)) : null,
    );
    return mode === "row" && item.timing ? t.timed(item.timing, text) : text;
  };
  const labelOf = (item: BoardItem) => {
    const day = item.offset === null ? null : dayOfItem(item, item.offset);
    const said =
      item.offset === null
        ? (item.note ?? t.undated)
        : dayText
          ? dayText(item, item.offset, "row", item.end)
          : item.timing === "period" && item.end != null
          ? `${t.timingWord.period} ${spanOf(item, item.offset, item.end, true)}`
          : item.timing
            ? t.timed(item.timing, t.when(item.offset, day ? formatDay(day) : null))
            : t.when(item.offset, day ? formatDay(day) : null);
    return t.cardLabel(
      fullName(item),
      kinds[item.type]?.label ?? "",
      said,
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
