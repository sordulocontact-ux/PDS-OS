"use client";

import { useEffect, useRef } from "react";

/**
 * The header's empty slot for a step's « ⋯ » (useModuleMenuSlot). Marked
 * `data-ready` once React hydrated it: a portal into it before then left a
 * button React did not expect, a hydration error on the Master's pages
 * (seen on 05/12/2026 when the header streams after the step).
 */
export function ModuleMenuSlot() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    ref.current?.setAttribute("data-ready", "");
  }, []);
  return <span ref={ref} data-module-menu="" className="contents" />;
}
