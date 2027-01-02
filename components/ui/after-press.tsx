"use client";

import { useEffect, useState } from "react";

// Whether a pointer is held down: a field is left on the press, before the
// click lands.
let held = false;
if (typeof document !== "undefined") {
  const release = () => (held = false);
  document.addEventListener("pointerdown", () => (held = true), true);
  document.addEventListener("pointerup", release, true);
  document.addEventListener("pointercancel", release, true);
}

/**
 * What appears when a field is left (its error) waits for the press to end:
 * inserted at once, it pushed the page and the click fell beside its target.
 */
export function AfterPress({ children }: { children: React.ReactNode }) {
  const [waiting, setWaiting] = useState(() => held);
  useEffect(() => {
    if (!waiting) return;
    // After the click, dispatched in the same task as the release.
    const show = () => setTimeout(() => setWaiting(false), 0);
    if (!held) {
      show();
      return;
    }
    document.addEventListener("pointerup", show);
    document.addEventListener("pointercancel", show);
    return () => {
      document.removeEventListener("pointerup", show);
      document.removeEventListener("pointercancel", show);
    };
  }, [waiting]);
  return waiting ? null : children;
}
