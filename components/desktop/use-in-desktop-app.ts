"use client";

import { useSyncExternalStore } from "react";

import { inDesktopApp } from "@/lib/desktop/bridge";

const subscribe = () => () => {};

/**
 * True in the Mac app (desktop/, Tauri), false in a browser and on the
 * server: read after hydration, never a mismatch.
 */
export function useInDesktopApp(): boolean {
  return useSyncExternalStore(subscribe, inDesktopApp, () => false);
}
