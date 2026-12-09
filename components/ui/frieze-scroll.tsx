"use client";

import { useEffect, useRef } from "react";

/**
 * Brings a frieze's open point into view when the frieze scrolls in its
 * box (a phone: the Distribution's « Clôture », 7th point, was off screen,
 * seen on 04/12/2026). Rendered right after the frieze's list, it centres
 * the point marked `aria-current="step"`, once, without animation.
 */
export function FriezeScroll() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const list = ref.current?.previousElementSibling;
    if (!(list instanceof HTMLElement)) return;
    if (list.scrollWidth <= list.clientWidth) return;
    const open = list.querySelector('[aria-current="step"]');
    if (!(open instanceof HTMLElement)) return;
    const box = list.getBoundingClientRect();
    const at = open.getBoundingClientRect();
    list.scrollLeft += at.left - box.left - (box.width - at.width) / 2;
  }, []);
  return <span ref={ref} hidden />;
}
