"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";

import { ButtonRoll } from "@/components/ui/button";
import { useSegmentIndicator } from "@/components/ui/use-segment-indicator";
import { ViewLink } from "@/components/ui/view-link";
import { cn } from "@/lib/utils";

/**
 * One choice among a few, as segments in a framed bar (référence de Sacha
 * du 05/11/2026, « Spans | Traces »): a hairline frame on the control's
 * ground, the chosen segment on a soft grey, the others in secondary ink.
 * Replaces the row of pills for every single choice: a form's choice
 * (`SegmentedControl`, through `ChipChoice`) and a view of a list in the URL
 * (`SegmentedLinks`, through `ViewToggle`). Several choices that combine stay
 * `FilterChip`. Too many segments for the width wrap inside the frame. The
 * chosen ground slides from one segment to the next (`useSegmentIndicator`).
 * The label of a segment not chosen rolls on hover, as a button's
 * (`ButtonRoll`); no growth, which would push it out of the sliding ground.
 */

// `bare`: the segments alone, without the frame (a menu's tabs, Figma's
// notifications: « All · Requests · Unread »).
const frameClass = (fill: boolean, bare = false) =>
  cn(
    "group/segments relative max-w-full flex-wrap gap-1 rounded-[var(--radius-xl)]",
    !bare && "border border-border bg-[var(--control-bg)] p-1",
    fill ? "flex w-full" : "inline-flex",
  );

const segmentClass = (active: boolean, fill: boolean, bare = false) =>
  cn(
    "relative inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] font-medium whitespace-nowrap no-underline transition-[background-color,color] duration-[var(--duration-fast)] ease-[var(--ease-standard)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40",
    // Bare: a menu's tabs, smaller (the notifications, Sacha 06/11/2026).
    bare
      ? "min-h-7 px-2.5 text-xs"
      : "h-[calc(var(--density-control-h)-10px)] px-4 text-sm",
    fill && "flex-1",
    // Its own ground until the sliding one is measured (server HTML).
    active
      ? "bg-[var(--control-bg-soft)] text-foreground group-data-ready/segments:bg-transparent"
      : "group/button text-[color:var(--text-secondary)] hover:bg-[var(--control-bg-hover)] hover:text-foreground",
  );

// The sliding ground, under the segments (drawn first).
function Ground({ groundRef }: { groundRef: React.Ref<HTMLSpanElement> }) {
  return (
    <span
      ref={groundRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 bg-[var(--control-bg-soft)] opacity-0 transition-[clip-path] duration-[var(--duration-slide)] ease-[var(--ease-standard)] motion-reduce:transition-none"
    />
  );
}

export type SegmentOption<V extends string> = { value: V; label: ReactNode };

/**
 * A choice of a form, as a radio group: arrows move the choice, Tab enters
 * on the chosen segment. `deselectable`: a second click on the chosen
 * segment clears it. `fill`: the bar takes the whole width, segments shared.
 * `bare`: no frame around the segments.
 */
export function SegmentedControl<V extends string>({
  options,
  value,
  onChange,
  deselectable = false,
  fill = false,
  bare = false,
  className,
  ...aria
}: {
  options: SegmentOption<V>[];
  value: V | null;
  onChange: (value: V | null) => void;
  deselectable?: boolean;
  fill?: boolean;
  bare?: boolean;
  className?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-label"?: string;
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const chosen = options.findIndex((option) => option.value === value);
  const { frameRef, groundRef } = useSegmentIndicator(chosen);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + options.length) % options.length;
    onChange(options[next].value);
    buttons.current[next]?.focus();
  }

  return (
    <div
      ref={(element) => {
        frameRef.current = element;
      }}
      role="radiogroup"
      {...aria}
      className={cn(frameClass(fill, bare), className)}
    >
      <Ground groundRef={groundRef} />
      {options.map((option, index) => {
        const active = index === chosen;
        return (
          <button
            key={option.value}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            type="button"
            role="radio"
            data-segment
            aria-checked={active}
            // Tab enters on the chosen segment (the first when none is).
            tabIndex={index === (chosen < 0 ? 0 : chosen) ? 0 : -1}
            onClick={() =>
              onChange(active && deselectable ? null : option.value)
            }
            onKeyDown={(event) => onKeyDown(event, index)}
            className={segmentClass(active, fill, bare)}
          >
            <ButtonRoll>{option.label}</ButtonRoll>
          </button>
        );
      })}
    </div>
  );
}

/** Views of a page as the same bar: a link when the view is in the URL
 * (?vue=…), a button when the page filters in place (`onSelect`, Projets);
 * both can sit in one bar (Projets' « Archivés » is the server's). */
export function SegmentedLinks({
  label,
  options,
  fill = false,
  className,
}: {
  label: string;
  options: ({
    key?: string;
    label: ReactNode;
    current: boolean;
  } & (
    | { href: string; onSelect?: never }
    | { href?: never; onSelect: () => void }
  ))[];
  fill?: boolean;
  className?: string;
}) {
  const { frameRef, groundRef } = useSegmentIndicator(
    options.findIndex((option) => option.current),
    label,
  );
  return (
    <nav
      ref={(element) => {
        frameRef.current = element;
      }}
      aria-label={label}
      className={cn(frameClass(fill), className)}
    >
      <Ground groundRef={groundRef} />
      {options.map((option, index) =>
        option.href !== undefined ? (
          <ViewLink
            key={option.key ?? option.href}
            data-segment
            href={option.href}
            aria-current={option.current ? "page" : undefined}
            className={segmentClass(option.current, fill)}
          >
            <ButtonRoll>{option.label}</ButtonRoll>
          </ViewLink>
        ) : (
          <button
            key={option.key ?? index}
            type="button"
            data-segment
            aria-pressed={option.current}
            onClick={option.onSelect}
            className={segmentClass(option.current, fill)}
          >
            <ButtonRoll>{option.label}</ButtonRoll>
          </button>
        ),
      )}
    </nav>
  );
}
