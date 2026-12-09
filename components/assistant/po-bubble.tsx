"use client";

import { IconSparkle3, IconXmark } from "nucleo-sharp-essential";

import type { useBubblePlace } from "@/components/assistant/use-bubble-place";
import { ShortcutKeys } from "@/components/shell/shortcuts/shortcut-keys";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Bubble = ReturnType<typeof useBubblePlace>;

/**
 * PO's bubble (Ibé, 30/11/2026): a round button at the screen's edge, that
 * opens a conversation with PO and can be dragged up, down or to the other
 * side. The wrapper moves (spring at release), the button only presses.
 */
export function PoBubble({
  ref,
  bubble,
  open,
  label,
  onClick,
}: {
  ref: React.Ref<HTMLButtonElement>;
  bubble: Bubble;
  open: boolean;
  label: string;
  onClick: () => void;
}) {
  const { point, place, dragging, endedDrag, handlers } = bubble;
  if (!point) return null;
  return (
    <div
      data-dragging={dragging || undefined}
      className="po-bubble fixed top-0 left-0 z-40 print:hidden"
      style={
        {
          "--po-x": `${point.x}px`,
          "--po-y": `${point.y}px`,
        } as React.CSSProperties
      }
    >
      <Tooltip disabled={open || dragging}>
        <TooltipTrigger
          render={
            <button
              ref={ref}
              type="button"
              aria-label={label}
              aria-expanded={open}
              onClick={() => {
                if (!endedDrag()) onClick();
              }}
              {...handlers}
              className={cn(
                "po-bubble-button flex size-12 cursor-pointer touch-none items-center justify-center rounded-full bg-primary text-primary-foreground shadow-elevation-2 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                dragging && "cursor-grabbing",
              )}
            />
          }
        >
          {open ? (
            <IconXmark aria-hidden className="size-5" />
          ) : (
            <IconSparkle3 aria-hidden className="size-5" />
          )}
        </TooltipTrigger>
        <TooltipContent side={place.side === "right" ? "left" : "right"}>
          <span className="flex items-center gap-2">
            {label}
            <ShortcutKeys action="assistant" />
          </span>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
