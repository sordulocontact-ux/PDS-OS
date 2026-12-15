"use client";

import { IconChevronLeft } from "nucleo-sharp-essential";
import { useEffect, useRef, useState } from "react";

import { usePoBubbleAside } from "@/components/assistant/use-bubble-aside";
import { Button } from "@/components/ui/button";
import type { TalkWords } from "@/lib/i18n/fr/brief-talk";
import { cn } from "@/lib/utils";

/**
 * The row under a screen in tiles (proto brief-questions, version 10):
 * « ‹ Précédente » on the left when there is a step before, « Passer » in
 * outline and « Continuer » full on the right. On a computer it stays in
 * view at the bottom of the screen, with a ground only while it is stuck
 * over the page; on a phone it is always docked at the bottom, full
 * width, its height kept in the flow (nothing under it) and PO's bubble
 * above it. Never a disabled button: « Continuer » says what is missing.
 */
export function TilesActions({
  onPrevious,
  onPass,
  passLabel,
  onNext,
  nextLabel,
  busy,
  w,
}: {
  onPrevious?: (() => void) | null;
  onPass?: (() => void) | null;
  passLabel?: string;
  onNext?: (() => void) | null;
  nextLabel?: string;
  busy: boolean;
  w: TalkWords;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLSpanElement>(null);
  const [stuck, setStuck] = useState(false);
  usePoBubbleAside(ref, "lift");
  // Stuck = its own place in the flow is below the screen.
  useEffect(() => {
    const el = end.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) =>
      setStuck(!entry.isIntersecting),
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <>
      <div
        ref={ref}
        className={cn(
          "sticky bottom-0 z-10 flex items-center gap-2 py-4",
          stuck &&
            "border-t border-[color:var(--border-hairline)] bg-[var(--surface-page)]",
          "max-sm:fixed max-sm:inset-x-0 max-sm:z-20 max-sm:border-t max-sm:border-[color:var(--border-hairline)] max-sm:bg-[var(--surface-page)] max-sm:px-4 max-sm:pt-3 max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom))]",
        )}
      >
        {onPrevious && (
          <Button
            type="button"
            variant="outline"
            className="max-sm:h-12"
            aria-label={w.tiles.previous}
            onClick={onPrevious}
          >
            <IconChevronLeft aria-hidden />
            <span className="max-sm:sr-only">{w.tiles.previous}</span>
          </Button>
        )}
        <span className="flex-1" />
        {onPass && (
          <Button
            type="button"
            variant="outline"
            className="max-sm:h-12"
            onClick={() => !busy && onPass()}
          >
            {passLabel ?? w.tiles.pass}
          </Button>
        )}
        {onNext && (
          <Button
            type="button"
            className="max-sm:h-12 max-sm:flex-1"
            aria-busy={busy || undefined}
            onClick={() => !busy && onNext()}
          >
            {nextLabel ?? w.tiles.next}
          </Button>
        )}
      </div>
      {/* Its place in the flow: on a phone, the docked row's height. */}
      <span
        ref={end}
        aria-hidden
        className="block h-px max-sm:h-[calc(4.75rem+env(safe-area-inset-bottom))]"
      />
    </>
  );
}
