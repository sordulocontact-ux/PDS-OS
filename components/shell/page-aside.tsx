"use client";

import { IconXmark } from "nucleo-sharp-essential";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { core } from "@/lib/i18n/fr/core";

/** Where a page that can open a frame beside itself keeps its room. */
export const PAGE_ASIDE_ID = "page-aside";

/** The room of the frame, at the right of a page (server-safe host: an
 * element that lays out nothing until a frame is portalled into it). */
export function PageAsideHost() {
  return <div id={PAGE_ASIDE_ID} className="contents" />;
}

/**
 * A frame anchored at the right of the page (Sacha, 04/12/2026: « je ne
 * voudrais pas qu'elle ait d'ombre portée, je voudrais juste une nouvelle
 * frame à droite qui s'ouvre »): a column of the page, not a dialog — it
 * accompanies a workspace one keeps using (the Planche: drag, zoom, another
 * card changes its content). No shadow, no scrim, no blur: a hairline on its
 * left, the page's surface. Anchored at the right edge of the window, from
 * under the top bar down to the bottom (Sacha 16/12/2026: inside the page's
 * column it « flottait », off the edge, short of the top and the bottom),
 * its content scrolling inside, its gestures kept at its bottom. Focus
 * enters it as it opens, never trapped; Échap and « Fermer » close it and
 * give the focus back to `returnFocusId`. Three widths: from `xl` the page
 * narrows to make room (the app's `main` takes its width as padding while a
 * frame is open: `xl:has-[[data-slot=page-aside]]:pr-96`); from `md` to
 * `xl` (a narrower window) there is no room to push the page, so it stays
 * over the page's edge, same hairline, still no shadow nor scrim; under
 * `md` it rises from the bottom, full width. Portalled into the page's
 * `PageAsideHost`, inside `main`.
 */
export function PageAside({
  open,
  title,
  onClose,
  returnFocusId,
  footer,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  returnFocusId?: string | null;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const frame = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  const back = useRef<string | null | undefined>(returnFocusId);
  useLayoutEffect(() => {
    closeRef.current = onClose;
    // Kept while open: once closed, the card it came from gets the focus.
    if (open) back.current = returnFocusId;
  });

  useEffect(() => {
    if (!open) return;
    // Focus enters the frame: its first field, else its first control.
    const el = frame.current;
    const first =
      el?.querySelector<HTMLElement>("[data-autofocus]") ??
      el?.querySelector<HTMLElement>("input, textarea, button");
    first?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      // A popover or a dialog open above it closes first.
      if (document.querySelector("[role=dialog][data-open], [data-popup-open]"))
        return;
      closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      const id = back.current;
      if (id) requestAnimationFrame(() => document.getElementById(id)?.focus());
    };
  }, [open]);

  // Opened by a gesture, so on the client only: its room is in the page.
  if (!open) return null;
  const host = document.getElementById(PAGE_ASIDE_ID) ?? document.body;
  return createPortal(
    <section
      ref={frame}
      role="region"
      aria-label={title}
      data-slot="page-aside"
      className="fixed inset-x-0 bottom-0 z-40 flex max-h-[86dvh] flex-col border-t border-[color:var(--border-default)] bg-background transition-[translate,opacity] duration-[var(--duration-base)] ease-[var(--ease-out)] motion-reduce:transition-none md:top-[var(--project-bar-height)] md:right-0 md:left-auto md:max-h-none md:w-96 md:border-t-0 md:border-l md:border-[color:var(--border-hairline)] starting:translate-y-4 starting:opacity-0 md:starting:translate-x-4 md:starting:translate-y-0"
    >
      <div className="flex shrink-0 items-center gap-3 border-b border-[color:var(--border-hairline)] py-3 pr-3 pl-5">
        <h2 className="min-w-0 flex-1 truncate text-[length:var(--type-body-lg)] font-[550]">
          {title}
        </h2>
        <Button variant="ghost" size="icon-sm" onClick={onClose}>
          <IconXmark aria-hidden />
          <span className="sr-only">{core.dialogs.close}</span>
        </Button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-5 py-5">
        {children}
      </div>
      {footer && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-[color:var(--border-hairline)] px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {footer}
        </div>
      )}
    </section>,
    host,
  );
}
