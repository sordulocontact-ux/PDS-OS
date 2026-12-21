"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import {
  cardsOf,
  clearGhosts,
  detailOf,
  easeOut,
  fadeIn,
  flip,
  FRESH_MS,
  ghost,
  ghostBox,
  keepOpenInList,
  listOf,
  markEdges,
  modeOf,
  ms,
  openCardOf,
  revealDetail,
  snapshotOf,
  type Snapshot,
} from "@/components/ui/card-tabs-motion";
import { cn } from "@/lib/utils";

/**
 * A row of cards whose chosen card opens a detail (CSS `.card-tabs`,
 * app/globals.css). Nothing open: the grid of whole cards. A card open
 * (Sacha 09/12/2026, proto « Colonne »): the cards line up in a narrow
 * column on the left, sticky, compact (PersonCard), the detail beside them,
 * the chosen card joined to it as a tab on its side; on a phone, a row of
 * compact cards scrolled sideways above the detail, joined by its bottom.
 * `closeHref` null (a card alone, nothing to close it to): the card stays
 * whole, tab of the detail under it. The cards come from the server
 * (`cardTabProps`, `CardTabCorners`), the detail apart (`detail`,
 * `CardTabDetail`, components/ui/card-tabs-parts.tsx), after the list in
 * the keyboard's order.
 *
 * The open card is in the address: changing it is a navigation, which
 * renders the page anew. What it was is kept here (`memory`), on the click,
 * ↑/↓ or Échap, and replayed once the new one is there: the « Fondu »
 * (Sacha 07/12/2026) between two cards of the column — the former tab fades
 * out while the new one fades in, the detail's height follows, its content
 * fades in —; opening or closing, each card glides from its place to the
 * new one. Interruptible; reduced motion: a short fade only.
 *
 * Until the new page is there (Sacha 17/12/2026: no placeholder of the
 * whole page between two people, the old one stays on screen), the card
 * chosen is marked at once and the detail shown fades (`data-pending`,
 * app/globals.css): the row answers the click, never the window alone.
 */

const memory = new Map<string, Snapshot>();
const ARROWS: Record<string, number> = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
};

export function CardTabs({
  id,
  openKey,
  closeHref,
  detail,
  className,
  children,
}: {
  // Names the row across navigations (one page may have several rows).
  id: string;
  openKey: string | null;
  // Where Échap and the × go (the row with nothing open); null: a card
  // alone, open for good.
  closeHref: string | null;
  // The open card's detail (`CardTabDetail`).
  detail?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const tabs = !openKey ? "grid" : closeHref ? "column" : "tab";
  const remember = () => {
    if (ref.current) memory.set(id, snapshotOf(ref.current));
  };
  // The card chosen while its page is on the way (`to`, or "" closing),
  // from the card open then (`from`): over as soon as another is open.
  const [pending, setPending] = useState<{
    from: string | null;
    to: string;
  } | null>(null);
  const waiting = pending && pending.from === openKey ? pending : null;
  const wait = (to: string) => {
    const next = { from: openKey, to };
    setPending(next);
    // A navigation that lands on the same card (a redirect) or fails.
    setTimeout(() => setPending((p) => (p === next ? null : p)), 10_000);
  };

  // The card chosen drawn as chosen before its page arrives.
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || !waiting?.to) return;
    const card = cardsOf(root).find((el) => el.dataset.tabCard === waiting.to);
    card?.setAttribute("data-tab-pending", "");
    return () => card?.removeAttribute("data-tab-pending");
  }, [waiting?.to]);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    clearGhosts(root);
    markEdges(root);
    keepOpenInList(root);
    // Read, then forgotten a moment later: a second run of the effect (React's
    // strict mode in development) plays the same change again.
    const s = memory.get(id);
    if (s)
      setTimeout(() => {
        if (memory.get(id) === s) memory.delete(id);
      }, 1000);
    const running: Animation[] = [];
    const clipped: HTMLElement[] = [];
    let stopped = false;
    if (s && performance.now() - s.at < FRESH_MS && s.key !== openKey) {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const mode = modeOf(root);
      const card = openCardOf(root);
      const detail = detailOf(root);
      const content = ms("--duration-fast", 120);
      if (s.mode !== mode) {
        // Opening or closing: each card glides to its new place.
        running.push(...flip(root, s.rects, reduce));
        running.push(
          ...fadeIn(detail, content + 30, reduce ? 0 : 80, reduce),
        );
      } else if (s.ghost && card && detail) {
        // From one card of the column to another: the « Fondu ».
        revealDetail(root);
        if (!reduce) {
          root.classList.add("is-fading");
          const cross = ms("--duration-grow", 200);
          running.push(
            ...[
              ghost(root, s.ghost, s.op, 0, cross),
              ghost(root, ghostBox(root, card), 0, 1, cross),
            ].filter((a): a is Animation => a !== null),
          );
          const to = detail.getBoundingClientRect().height;
          if (Math.abs(to - s.detailH) > 1) {
            detail.style.overflow = "hidden";
            clipped.push(detail);
            const a = detail.animate(
              [{ height: `${s.detailH}px` }, { height: `${to}px` }],
              { duration: ms("--duration-slide", 240), easing: easeOut() },
            );
            // A cancelled run's events come late: only this run's end unclips.
            a.onfinish = () => {
              if (!stopped) detail.style.overflow = "";
            };
            running.push(a);
          }
        }
        running.push(...fadeIn(detail, content + 30, reduce ? 0 : 40, reduce));
      }
      // Focus stays on the row: the card opened, or the one closed.
      const active = document.activeElement;
      if (!active || active === document.body) {
        const target =
          card ??
          cardsOf(root).find((el) => el.dataset.tabCard === s.key) ??
          null;
        target?.focus({ preventScroll: true });
      }
      Promise.all(running.map((a) => a.finished.catch(() => null))).then(
        () => {
          if (!stopped) root.classList.remove("is-fading");
        },
      );
      // Never left « fading » (cards redrawn under a ghost) if an end is lost.
      setTimeout(() => {
        if (!stopped) root.classList.remove("is-fading");
      }, 600);
    }
    // The column sticks while the page scrolls: where it meets the detail
    // changes, its corners follow.
    let frame = 0;
    const edges = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => markEdges(root));
    };
    const observer = new ResizeObserver(edges);
    observer.observe(root);
    const list = listOf(root);
    list?.addEventListener("scroll", edges, { passive: true });
    if (openKey) window.addEventListener("scroll", edges, { passive: true });
    return () => {
      stopped = true;
      running.forEach((a) => a.cancel());
      clipped.forEach((el) => (el.style.overflow = ""));
      root.classList.remove("is-fading");
      clearGhosts(root);
      cancelAnimationFrame(frame);
      observer.disconnect();
      list?.removeEventListener("scroll", edges);
      window.removeEventListener("scroll", edges);
    };
  }, [id, openKey]);

  // Échap closes the open card (docs/VISION-UX.md rule 24), not while
  // typing, nor while a dialog or a menu above it takes the key.
  useEffect(() => {
    if (!openKey || !closeHref) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      if (document.querySelector('[role="dialog"], [role="menu"]')) return;
      remember();
      wait("");
      router.push(closeHref, { scroll: false });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // `remember` reads the DOM only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openKey, closeHref, router, id]);

  // ↑/↓ (← → on a phone's row) from one card of the column to the next.
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = ARROWS[event.key];
    if (tabs !== "column" || !step || !ref.current) return;
    const card = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-tab-card]",
    );
    const cards = cardsOf(ref.current);
    const next = card ? cards[cards.indexOf(card) + step] : undefined;
    if (!next) return;
    event.preventDefault();
    next.focus({ preventScroll: true });
    next.click();
  };

  return (
    <div className="@container min-w-0">
      <div
        ref={ref}
        data-card-tabs={id}
        data-tabs={tabs}
        data-pending={waiting ? "" : undefined}
        aria-busy={waiting ? true : undefined}
        // A card chosen, or the × of the detail: the row remembered before
        // the address changes.
        onClickCapture={(event) => {
          const hit = (event.target as HTMLElement).closest<HTMLElement>(
            "[data-tab-card], [data-tab-close]",
          );
          if (!hit || !ref.current?.contains(hit)) return;
          remember();
          // A new tab or window: this page does not change.
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          // Only a link navigates (a card with `onClick` opens in place).
          if (hit.closest("a[href]") || hit.matches("[data-tab-close]"))
            wait(
              hit.dataset.tabCard && hit.dataset.tabCard !== openKey
                ? hit.dataset.tabCard
                : "",
            );
        }}
        className={cn("card-tabs", className)}
      >
        {/* The cards read the row's state from here (PersonCard compact),
            never the detail's own cards. */}
        <div
          data-tabs={tabs}
          className="card-tabs-list group/tabs"
          onKeyDown={onKeyDown}
        >
          {children}
        </div>
        {detail}
      </div>
    </div>
  );
}
