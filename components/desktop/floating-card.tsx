"use client";

import { cva } from "class-variance-authority";
import { useEffect, useRef } from "react";

import { invoke } from "@/lib/desktop/bridge";

const cardVariants = cva(
  // No CSS shadow: the window is the card's exact size, macOS rounds its
  // corners and draws the shadow (desktop/src-tauri/src/windows.rs).
  "shrink-0 animate-in duration-200 ease-[var(--ease-out)] fade-in-0",
  {
    variants: {
      variant: {
        // The meeting card « Réunion détectée ».
        card: "grid w-80 gap-3 rounded-xl border border-border bg-card p-3",
        // The recording pill (as Notion's): one round line, a rounded card
        // when it asks something. Dark in both themes, as the dictation's.
        recording:
          "grid max-w-80 gap-2 rounded-floating border border-[color:var(--border-floating)] bg-[var(--surface-floating)] p-1 text-sm text-[color:var(--text-on-dark)]",
        // The dictation pill, bottom centre.
        pill: "flex h-10 max-w-80 items-center gap-2 rounded-pill border border-[color:var(--border-floating)] bg-[var(--surface-floating)] px-4 text-sm text-[color:var(--text-on-dark)]",
      },
    },
  },
);

/**
 * A floating window of the Mac app (desktop/): the window is transparent and
 * exactly the size of this card, so it never covers more of the screen than
 * what it shows. The app is told each new size and keeps the window at its
 * place. The recorder's card moves with the mouse: dropped, it glides to the
 * nearest corner or middle of an edge (desktop/src-tauri/src/placement.rs).
 * Only the card itself drags (`data-tauri-drag-region` holds on the element
 * clicked, not its parents): its texts and pictures let the click through
 * (`pointer-events-none`), its buttons keep it.
 */
export function FloatingCard({
  window,
  variant,
  children,
}: {
  // The app's window that holds the card (desktop/src-tauri/src/windows.rs):
  // the meeting card or the recording pill, or the dictation pill.
  window: "recorder" | "dictation";
  variant: "card" | "recording" | "pill";
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = ref.current;
    if (!card) return;
    // Layout size, not the painted one: the entrance zoom must not shrink the window.
    const observer = new ResizeObserver(() => {
      void invoke("window_fit", {
        window,
        width: card.offsetWidth,
        height: card.offsetHeight,
        radius: parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0,
      }).catch(() => {});
    });
    observer.observe(card);
    return () => observer.disconnect();
  }, [window]);

  return (
    <div className="flex justify-end">
      <div
        ref={ref}
        data-tauri-drag-region={window === "recorder" ? "" : undefined}
        // Its own size, never squeezed by the window it sizes.
        className={cardVariants({ variant })}
      >
        {children}
      </div>
    </div>
  );
}
