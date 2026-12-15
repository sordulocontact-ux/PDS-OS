// The geometry and the « Fondu » of CardTabs (components/ui/card-tabs.tsx),
// read from the DOM only: where the cards are, how the open one meets its
// detail, and the animations played once a navigation changed the open card.

export type TabsMode = "grid" | "column" | "row";
type Box = { top: number; left: number; w: number; h: number };
export type Snapshot = {
  key: string | null;
  mode: TabsMode;
  // Each card's box, relative to the row (a grid ↔ column change).
  rects: Map<string, Box>;
  // The open card's box in its list (its ghost).
  ghost: Box | null;
  detailH: number;
  op: number;
  at: number;
};

export const FRESH_MS = 10_000;

const css = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() ||
  fallback;
// A duration token in milliseconds (« 200ms », or « .2s » once minified).
export const ms = (name: string, fallback: number) => {
  const value = css(name, `${fallback}ms`);
  const n = parseFloat(value);
  if (!Number.isFinite(n)) return fallback;
  if (value.endsWith("ms")) return n;
  return value.endsWith("s") ? n * 1000 : n;
};
export const easeOut = () => css("--ease-out", "cubic-bezier(0, 0, 0.2, 1)");

export const listOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>(":scope > .card-tabs-list");
export const detailOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>(":scope > [data-tab-detail]");
export const openCardOf = (root: HTMLElement) =>
  listOf(root)?.querySelector<HTMLElement>(":scope > [data-tab-open]") ?? null;
export const cardsOf = (root: HTMLElement) =>
  Array.from(
    listOf(root)?.querySelectorAll<HTMLElement>(":scope > [data-tab-card]") ??
      [],
  );

/** Grid (nothing open), column (the list beside the detail) or row (the
 * list above it: a phone, a card alone). */
export function modeOf(root: HTMLElement): TabsMode {
  const list = listOf(root);
  const detail = detailOf(root);
  if (!list || !detail) return "grid";
  return list.getBoundingClientRect().bottom <=
    detail.getBoundingClientRect().top + 2
    ? "row"
    : "column";
}

/** The open card's box in its list, bridge included (its ghost): the
 * list's padding is the gap the bridge crosses. */
export function ghostBox(root: HTMLElement, card: HTMLElement): Box {
  const list = listOf(root);
  const style = list ? getComputedStyle(list) : null;
  const column = modeOf(root) === "column";
  return {
    top: card.offsetTop,
    left: card.offsetLeft,
    w: card.offsetWidth + (column ? parseFloat(style?.paddingRight ?? "0") : 0),
    h: card.offsetHeight + (column ? 0 : parseFloat(style?.paddingBottom ?? "0")),
  };
}

/** Where the open card meets its detail: no inward corner on a side where
 * their edges run on (`data-edge-*`); the column scrolls on its own only
 * when it overflows, nothing else crops the corners. */
export function markEdges(root: HTMLElement) {
  const list = listOf(root);
  const card = openCardOf(root);
  const detail = detailOf(root);
  if (list) {
    const over =
      root.dataset.tabs === "column" &&
      list.scrollHeight > list.clientHeight + 1;
    list.toggleAttribute("data-overflow", over);
  }
  if (!card || !detail) return;
  const a = card.getBoundingClientRect();
  const b = detail.getBoundingClientRect();
  const row = modeOf(root) === "row";
  const edges = {
    l: row && Math.abs(a.left - b.left) < 2,
    r: row && Math.abs(a.right - b.right) < 2,
    t: !row && Math.abs(a.top - b.top) < 2,
    b: !row && Math.abs(a.bottom - b.bottom) < 2,
  };
  for (const el of [card, detail])
    for (const [side, on] of Object.entries(edges))
      el.toggleAttribute(`data-edge-${side}`, on);
}

/** What is open and where, before the address changes. */
export function snapshotOf(root: HTMLElement): Snapshot {
  const base = root.getBoundingClientRect();
  const rects = new Map<string, Box>();
  for (const el of cardsOf(root)) {
    const r = el.getBoundingClientRect();
    rects.set(el.dataset.tabCard ?? "", {
      top: r.top - base.top,
      left: r.left - base.left,
      w: r.width,
      h: r.height,
    });
  }
  const card = openCardOf(root);
  const fading = listOf(root)?.querySelector<HTMLElement>(
    ":scope > .card-tabs-ghost[data-to='1']",
  );
  return {
    key: card?.dataset.tabCard ?? null,
    mode: modeOf(root),
    rects,
    ghost: card ? ghostBox(root, card) : null,
    detailH: detailOf(root)?.getBoundingClientRect().height ?? 0,
    op: fading ? Number(getComputedStyle(fading).opacity) : 1,
    at: performance.now(),
  };
}

/** The open card kept in view inside its own list (never the page). */
export function keepOpenInList(root: HTMLElement) {
  const list = listOf(root);
  const card = openCardOf(root);
  if (!list || !card) return;
  const l = list.getBoundingClientRect();
  const a = card.getBoundingClientRect();
  if (list.scrollHeight > list.clientHeight + 1) {
    if (a.top < l.top) list.scrollTop -= l.top - a.top;
    else if (a.bottom > l.bottom) list.scrollTop += a.bottom - l.bottom;
  }
  if (list.scrollWidth > list.clientWidth + 1) {
    if (a.left < l.left) list.scrollLeft -= l.left - a.left;
    else if (a.right > l.right) list.scrollLeft += a.right - l.right;
  }
}

/** Another person chosen while reading far down a long detail: the new
 * detail's top back in view, under what sticks above it. */
export function revealDetail(root: HTMLElement) {
  const list = listOf(root);
  const detail = detailOf(root);
  if (!list || !detail) return;
  const limit =
    modeOf(root) === "row"
      ? list.getBoundingClientRect().bottom
      : parseFloat(getComputedStyle(list).top) || 0;
  const top = detail.getBoundingClientRect().top;
  if (top < limit) window.scrollBy({ top: top - limit - 12 });
}

/** Ghosts left by a run that was interrupted (a click or a hover-driven
 * navigation before its end): none may stay over the cards. */
export function clearGhosts(root: HTMLElement) {
  listOf(root)
    ?.querySelectorAll(":scope > .card-tabs-ghost")
    .forEach((node) => node.remove());
}

/** A tab drawn over the list while two cards trade places. */
export function ghost(
  root: HTMLElement,
  box: Box,
  from: number,
  to: number,
  duration: number,
): Animation | null {
  const list = listOf(root);
  if (!list) return null;
  const node = document.createElement("div");
  node.className = "card-tabs-ghost";
  node.setAttribute("aria-hidden", "true");
  node.dataset.to = String(to);
  Object.assign(node.style, {
    top: `${box.top}px`,
    left: `${box.left}px`,
    width: `${box.w}px`,
    height: `${box.h}px`,
    // Never in the way of a click, whatever the stylesheet says.
    pointerEvents: "none",
  });
  for (const side of ["l", "r"]) {
    const corner = document.createElement("span");
    corner.dataset.tabCorner = side;
    node.append(corner);
  }
  list.append(node);
  // No inward corner where its edge runs on the detail's (markEdges).
  const d = detailOf(root)?.getBoundingClientRect();
  if (d) {
    const l = list.getBoundingClientRect();
    const top = l.top + box.top - list.scrollTop;
    const left = l.left + box.left - list.scrollLeft;
    const row = modeOf(root) === "row";
    const near = (a: number, b: number) => Math.abs(a - b) < 2;
    node.toggleAttribute("data-edge-l", row && near(left, d.left));
    node.toggleAttribute("data-edge-r", row && near(left + box.w, d.right));
    node.toggleAttribute("data-edge-t", !row && near(top, d.top));
    node.toggleAttribute("data-edge-b", !row && near(top + box.h, d.bottom));
  }
  const a = node.animate([{ opacity: from }, { opacity: to }], {
    duration,
    easing: easeOut(),
    fill: "forwards",
  });
  a.finished.catch(() => null).then(() => node.remove());
  a.oncancel = () => node.remove();
  // A last resort if the end is never reported (a hidden tab, a stalled
  // frame): the ghost goes anyway.
  setTimeout(() => node.remove(), duration + 250);
  return a;
}

/** The detail's content in a short fade (4 px, or none: reduced motion). */
export function fadeIn(
  el: HTMLElement | null,
  duration: number,
  delay: number,
  reduce: boolean,
): Animation[] {
  if (!el) return [];
  return Array.from(el.children).map((child) =>
    child.animate(
      reduce
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: "translateY(4px)" },
            { opacity: 1, transform: "none" },
          ],
      { duration, delay, easing: easeOut(), fill: "backwards" },
    ),
  );
}

/** Each card from its former place to its new one (grid ↔ column). */
export function flip(
  root: HTMLElement,
  before: Map<string, Box>,
  reduce: boolean,
): Animation[] {
  const base = root.getBoundingClientRect();
  return cardsOf(root).flatMap((el) => {
    const o = before.get(el.dataset.tabCard ?? "");
    if (!o) return [];
    const r = el.getBoundingClientRect();
    const dx = o.left - (r.left - base.left);
    const dy = o.top - (r.top - base.top);
    return [
      el.animate(
        reduce
          ? [{ opacity: 0.5 }, { opacity: 1 }]
          : [
              { transform: `translate(${dx}px, ${dy}px)`, opacity: 0.5 },
              { transform: "none", opacity: 1 },
            ],
        {
          duration: reduce
            ? ms("--duration-fast", 120)
            : ms("--duration-slide", 240),
          easing: easeOut(),
        },
      ),
    ];
  });
}
