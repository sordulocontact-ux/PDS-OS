"use client";

import { IconCheck } from "nucleo-sharp-essential";
import type {
  CSSProperties,
  KeyboardEvent,
  PointerEvent,
  ReactNode,
} from "react";

import { StatusDot } from "@/components/ui/status-dot";
import { ViewLink } from "@/components/ui/view-link";
import { planche } from "@/lib/i18n/fr/planche";
import type { BoardMode } from "@/lib/ui/planche/scale";
import { cn } from "@/lib/utils";

import { PeriodGrips, TimingMarks, timingFrame } from "./board-card-marks";
import { BoardRowBody } from "./board-row-body";
import { fullName, type BoardItem, type BoardKind } from "./model";

const t = planche;

/**
 * One action on the Planche. Large view: its type's icon and its J-n, the
 * name on hover and focus (Sacha 04/12/2026: icons on the frieze in the
 * large view only); normal and close: its name, then its day — or, on the
 * Marketing page, where it stands (« À vous · … » in the selection colour,
 * « En retard · … » in red). Its sort by its shape (12/12/2026,
 * board-card-marks.tsx): a deadline ends on its day, a launch starts on it,
 * a period is a bar from its start to its end, stretched by its grips.
 * A button that opens its panel (the Brief), a link to its page (the
 * Marketing page), or a focusable block for who only reads.
 */
export function BoardCard({
  item,
  kind,
  mode,
  sub,
  label,
  style,
  placed = true,
  selected = false,
  lifted = false,
  ghost = false,
  onOpen,
  onPointerDown,
  onKeyDown,
  id,
  layout = "frieze",
  when = null,
  iconOnly = false,
  flush = false,
  onStretch,
  flipped = false,
}: {
  item: BoardItem;
  // Its kind's name and icon (the board's `kinds`).
  kind: BoardKind | undefined;
  mode: BoardMode;
  // Its second line: « J-7 · 28/11 », « À dater », or its state.
  sub: ReactNode;
  // Its whole name for a screen reader.
  label: string;
  style?: CSSProperties;
  // On the frieze (absolutely placed) or in « À dater ».
  placed?: boolean;
  selected?: boolean;
  lifted?: boolean;
  ghost?: boolean;
  onOpen?: () => void;
  onPointerDown?: (e: PointerEvent<HTMLElement>) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
  id?: string;
  // On the frieze or in « À dater »; `row`: a line of the phone's list,
  // its day said under it (`when`).
  layout?: "frieze" | "row";
  when?: string | null;
  // A period too short for its words: its type's icon, its name on hover.
  iconOnly?: boolean;
  // A row in a document (the Brief read): no side padding, on its text.
  flush?: boolean;
  // A period's grips pressed (the board stretches it).
  onStretch?: (edge: "start" | "end", e: PointerEvent<HTMLElement>) => void;
  // A deadline drawn after its day (no room before it).
  flipped?: boolean;
}) {
  const compact = (mode === "compact" || iconOnly) && layout === "frieze";
  const row = layout === "row";
  // Its shape says its sort on the frieze only (« À dater » has no day).
  const timing = placed && !row ? item.timing : undefined;
  const late = item.state?.late ?? false;
  // Following the plan (the Marketing page): the state is what one reads,
  // whole, on two lines at most; the name may be cut (whole on hover).
  const follow = item.href !== undefined || item.follow === true;
  const Icon = kind?.icon;
  const mine = item.state?.mine ?? false;
  const body = row ? (
    <BoardRowBody item={item} kind={kind} when={when} />
  ) : (
    <>
      {compact && Icon ? (
        <Icon
          aria-hidden
          className="size-4 shrink-0 text-[color:var(--text-secondary)]"
        />
      ) : null}
      {!iconOnly && (
      <span
        className={cn(
          "flex flex-col",
          compact
            ? "shrink-0"
            : timing === "period"
              ? // Its words stay at the visible edge of a bar that starts
                // (or ends) out of the frame: never « ampagne d'influ… ».
                "sticky right-2 left-2 w-fit max-w-full min-w-0"
              : "min-w-0 flex-1",
        )}
      >
        {!compact && (
          <span className="flex min-w-0 items-center gap-1 text-[length:var(--type-caption)] leading-[18px] font-[550]">
            {item.done && (
              <IconCheck aria-hidden className="size-3.5 shrink-0" />
            )}
            {item.proposal && <StatusDot tone="warning" label={t.proposal} />}
            <span className="truncate">{item.name}</span>
            {item.count && (
              <span className="shrink-0 whitespace-nowrap">
                · {item.count}
              </span>
            )}
          </span>
        )}
        <span
          className={cn(
            "text-[length:var(--type-micro)] leading-4",
            // The J-n is never cut; a state reads whole (two lines at most).
            compact
              ? "whitespace-nowrap"
              : follow
                ? "line-clamp-2 break-words"
                : "truncate",
            // A day in the app's figures; a state in words.
            (!item.state || compact) && "tabular-nums",
            late && !compact
              ? "text-[color:var(--tone-danger-fg)]"
              : mine && !compact
                ? "text-[color:var(--selection)]"
                : "text-[color:var(--text-tertiary)]",
          )}
        >
          {sub}
        </span>
      </span>
      )}
      {compact && (mine || late || item.done) && (
        <span
          aria-hidden
          className={cn(
            "ml-auto size-1.5 shrink-0 rounded-full",
            iconOnly && "ml-0",
            late
              ? "bg-[var(--tone-danger-fg)]"
              : mine
                ? "bg-[var(--selection)]"
                : "bg-[var(--text-tertiary)]",
          )}
        />
      )}
      {timing && <TimingMarks timing={timing} flipped={flipped} />}
      {timing === "period" && onStretch && !ghost && (
        <PeriodGrips shown={selected} onStretch={onStretch} />
      )}
      {(compact || follow || timing === "period") && (
        // The name, on hover and focus (never the only way: the label says it).
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-[calc(100%+6px)] left-0 z-10 hidden rounded-[var(--radius-sm)] bg-[var(--surface-inverse)] px-2 py-1 text-[length:var(--type-micro)] whitespace-nowrap text-[color:var(--text-on-dark)] group-hover/card:block group-focus-visible/card:block"
        >
          {fullName(item)}
        </span>
      )}
    </>
  );
  const frame = row
    ? cn(
        "group/card relative flex w-full flex-col gap-0.5 py-2.5 text-left text-foreground no-underline sm:flex-row sm:items-baseline sm:gap-4",
        flush ? "px-0" : "px-4",
        item.draft &&
          "rounded-[var(--radius-md)] outline-1 -outline-offset-1 outline-[color:var(--selection)] outline-dashed",
        item.done && "opacity-60",
        selected && "bg-[var(--selection-bg)]",
        (onOpen || item.href) &&
          "cursor-pointer transition-colors duration-[var(--duration-fast)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--focus-ring)] [@media(hover:hover)]:hover:bg-[var(--control-bg-hover)]",
      )
    : cn(
        "group/card flex items-center gap-1.5 rounded-[var(--radius-md)] border bg-[var(--surface-page)] px-2.5 text-left text-foreground no-underline select-none",
        placed ? "absolute" : follow ? "relative w-50" : "relative w-40",
        mode === "compact" ? "h-9" : follow ? "h-[60px]" : "h-12",
        iconOnly && "justify-center px-0",
        item.draft
          ? "border-dashed border-[color:var(--selection)]"
          : "border-[color:var(--border-default)]",
        item.done && "opacity-60",
        selected &&
          "border-[color:var(--selection)] ring-3 ring-[var(--selection-bg)]",
        lifted && "opacity-35",
        ghost &&
          "pointer-events-none fixed z-[70] scale-[1.03] border-[color:var(--border-hover)] motion-reduce:scale-100",
        (onOpen || item.href) &&
          "cursor-pointer transition-[border-color,box-shadow] duration-[var(--duration-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-ring)] [@media(hover:hover)]:hover:border-[color:var(--border-hover)]",
        item.movable && onOpen && "[@media(pointer:fine)]:cursor-grab",
        timing &&
          (flipped ? "rounded-l-none" : timingFrame[timing]),
        placed && item.lateFrame && "border-[color:var(--tone-danger-fg)]",
        // A tick over the card marks its day (normal and close views).
        placed &&
          !timing &&
          !compact &&
          !ghost &&
          "before:absolute before:-top-1.5 before:left-1/2 before:h-[5px] before:w-0.5 before:-translate-x-1/2 before:bg-[var(--text-tertiary)]",
      );
  if (ghost)
    return (
      <div aria-hidden className={frame} style={style}>
        {body}
      </div>
    );
  if (item.href)
    return (
      <ViewLink
        href={item.href}
        id={id}
        aria-label={label}
        className={frame}
        style={style}
      >
        {body}
      </ViewLink>
    );
  if (onOpen)
    return (
      <button
        type="button"
        id={id}
        aria-label={label}
        data-flipped={flipped || undefined}
        aria-keyshortcuts={
          item.movable
            ? `ArrowLeft ArrowRight Shift+ArrowLeft Shift+ArrowRight${
                item.timing === "period" ? " Alt+ArrowLeft Alt+ArrowRight" : ""
              }`
            : undefined
        }
        className={frame}
        style={style}
        onClick={onOpen}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
      >
        {body}
      </button>
    );
  return (
    <div
      id={id}
      tabIndex={0}
      aria-label={label}
      className={cn(
        frame,
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-ring)]",
      )}
      style={style}
    >
      {body}
    </div>
  );
}
