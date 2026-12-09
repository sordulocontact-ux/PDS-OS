"use client";

import { useLayoutEffect, useRef, useState } from "react";

import {
  SegmentedControl,
  type SegmentOption,
} from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";

/**
 * One choice of a modal's row: segments while they hold on one line;
 * choices too long for the control's column (« Artiste d'un collectif »,
 * a long state) one under the other as radio lines, never segments stacked
 * in their frame (Sacha 30/11/2026, « Nouveau deal »). Measured once shown:
 * a modal does not change width.
 */
export function RowChoice<V extends string>({
  options,
  value,
  onChange,
  deselectable = false,
  fill = false,
  label,
  describedBy,
}: {
  options: SegmentOption<V>[];
  value: V | null;
  onChange: (value: V | null) => void;
  deselectable?: boolean;
  fill?: boolean;
  label: string;
  describedBy?: string;
}) {
  const probe = useRef<HTMLDivElement>(null);
  const [stacked, setStacked] = useState(false);

  useLayoutEffect(() => {
    const box = probe.current;
    const frame = box?.querySelector<HTMLElement>("[role=radiogroup]");
    if (box && frame && frame.scrollWidth > box.clientWidth + 1)
      setStacked(true);
  }, []);

  if (stacked) {
    return (
      <div
        role="radiogroup"
        aria-label={label}
        aria-describedby={describedBy}
        className="flex flex-col gap-1 pt-1.5"
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() =>
                onChange(active && deselectable ? null : option.value)
              }
              className="flex min-h-8 items-center gap-2.5 rounded-[var(--radius-md)] px-1 text-left text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span
                aria-hidden
                className={cn(
                  "grid size-4 shrink-0 place-items-center rounded-full border",
                  active
                    ? "border-[color:var(--border-strong)]"
                    : "border-[color:var(--border-field)]",
                )}
              >
                {active && (
                  <span className="size-2 rounded-full bg-[color:var(--text-primary)]" />
                )}
              </span>
              <span
                className={cn(
                  active ? "text-foreground" : "text-[color:var(--text-secondary)]",
                )}
              >
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={probe} className="min-w-0">
      <SegmentedControl
        aria-label={label}
        aria-describedby={describedBy}
        options={options}
        value={value}
        onChange={onChange}
        deselectable={deselectable}
        fill={fill}
        // One line, measured: too long, the choices go one under the other.
        className="flex-nowrap"
      />
    </div>
  );
}
