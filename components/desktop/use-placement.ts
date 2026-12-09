"use client";

import { useEffect, useState } from "react";

import {
  DESKTOP_EVENTS,
  inDesktopApp,
  invoke,
  listen,
  type Placement,
} from "@/lib/desktop/bridge";

/**
 * Where the Mac app's recording card stands (desktop/src-tauri/src/placement.rs):
 * read once, then followed as it is dragged. On a side (the middle of the left
 * or right edge), the pill stands as a column (Sacha 04/12/2026).
 */
export function usePlacement() {
  const [placement, setPlacement] = useState<Placement | null>(null);

  useEffect(() => {
    if (!inDesktopApp()) return;
    void invoke<Placement>("recorder_placement")
      .then(setPlacement)
      .catch(() => {});
    return listen<Placement>(DESKTOP_EVENTS.placement, setPlacement);
  }, []);

  return { side: placement?.y === "center" && placement.x !== "center" };
}
