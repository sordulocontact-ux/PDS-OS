import { Fragment, type ReactNode } from "react";

import { planche } from "@/lib/i18n/fr/planche";
import { ViewLink } from "@/components/ui/view-link";
import { formatDay } from "@/lib/utils/day";
import { cn } from "@/lib/utils";

import { BoardCard } from "./board-card";
import { cardTexts } from "./card-text";
import type { BoardDayText, BoardItem, BoardKinds, BoardLane } from "./model";

const t = planche;

/**
 * The Planche as a list (« Liste », Sacha 04/12/2026; and the Marketing page
 * on a phone): the same cards and model, one line per action over the whole
 * width, read as text at rest — its name, its type and day said in full, its
 * state at the right —, in the order of their days, grouped by release in a
 * collective, « Aujourd'hui » at its place, « À dater » last. No axis, no
 * zoom, no drag: in the Brief a line opens its panel (the day changes
 * there), on the Marketing page its action. `flush`: in a document (the
 * Brief read, Sacha 17/12/2026), its lines between hairlines, no frame.
 */
export function BoardList({
  lanes,
  items,
  kinds,
  today,
  onOpen,
  selectedKey = null,
  cardIds = false,
  flush = false,
  footer,
  className,
  dayText,
}: {
  lanes: BoardLane[];
  items: BoardItem[];
  kinds: BoardKinds;
  today: string | null;
  onOpen?: (item: BoardItem) => void;
  selectedKey?: string | null;
  // Shown alone (not beside a hidden frieze): its lines carry the cards' ids,
  // for the focus to come back from the panel.
  cardIds?: boolean;
  flush?: boolean;
  // A gesture under the lanes (« Pousser un titre »).
  footer?: ReactNode;
  className?: string;
  dayText?: BoardDayText;
}) {
  const { when, labelOf, dayOfItem } = cardTexts(lanes, kinds, dayText);
  const several = lanes.length > 1;
  const undated = items.filter((i) => i.offset === null);
  const row = (item: BoardItem) => (
    <BoardCard
      key={item.key}
      id={cardIds ? `planche-${item.key}` : undefined}
      item={item}
      kind={kinds[item.type]}
      mode="normal"
      layout="row"
      placed={false}
      flush={flush}
      label={labelOf(item)}
      sub={null}
      when={
        item.offset !== null ? when(item, item.offset, "row") : (item.note ?? null)
      }
      selected={item.key === selectedKey}
      onOpen={onOpen && (() => onOpen(item))}
    />
  );
  const groups = lanes
    .map((lane) => ({
      lane,
      items: items
        .filter((i) => i.lane === lane.key && i.offset !== null)
        .sort((a, b) => (a.offset as number) - (b.offset as number)),
    }))
    // A lane with a gesture stays, so that it can be reached.
    .filter((g) => g.items.length > 0 || g.lane.action);
  const frame = cn(
    "flex flex-col [&>*+*]:border-t [&>*+*]:border-[color:var(--border-hairline)]",
    !flush &&
      "overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card",
  );
  const heading = cn(
    "pt-3 pb-1.5 text-[length:var(--type-caption)] text-[color:var(--text-secondary)]",
    !flush && "px-4",
  );
  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      {groups.map(({ lane, items: dated }) => {
        // « Aujourd'hui » before the first action of today or later.
        const next = today
          ? dated.findIndex(
              (i) => (dayOfItem(i, i.offset as number) ?? "") >= today,
            )
          : -1;
        return (
          <div key={lane.key} className={frame}>
            {(several || lane.action || lane.href) && (
              <div className={cn(heading, "flex items-baseline gap-2")}>
                {lane.href ? (
                  <ViewLink
                    href={lane.href}
                    className="font-[550] text-foreground"
                  >
                    {lane.name}
                  </ViewLink>
                ) : (
                  <span className="font-[550] text-foreground">
                    {lane.name}
                  </span>
                )}
                {lane.late && (
                  <span className="text-[color:var(--tone-danger-fg)]">
                    {lane.late}
                  </span>
                )}
                {lane.date && !lane.hideDate && (
                  <span className="text-[color:var(--text-tertiary)]">
                    {formatDay(lane.date)}
                  </span>
                )}
                {lane.action && (
                  <span className="self-center">{lane.action}</span>
                )}
              </div>
            )}
            {dated.map((item, i) => (
              <Fragment key={item.key}>
                {i === next && today && (
                  <div className="flex items-center gap-3 px-4 py-1.5 text-[length:var(--type-micro)] text-[color:var(--selection)]">
                    <span className="shrink-0">{t.today}</span>
                    <span
                      aria-hidden
                      className="h-px flex-1 border-t border-dashed border-[color:var(--selection)]"
                    />
                  </div>
                )}
                {row(item)}
              </Fragment>
            ))}
          </div>
        );
      })}
      {undated.length > 0 && (
        <div className={frame}>
          <div className={heading}>{t.toDate}</div>
          {undated.map(row)}
        </div>
      )}
      {footer && <div>{footer}</div>}
    </div>
  );
}
