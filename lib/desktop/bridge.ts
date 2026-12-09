/**
 * The bridge to the Mac app (desktop/, Tauri): its pages (/desktop/*) are
 * served by PDS OS like any page and talk to the app through the global Tauri
 * puts in its windows (`withGlobalTauri`). No npm package: nothing of it
 * reaches the web bundle. The names mirror desktop/src-tauri/src/events.rs.
 */

/** Events sent by the app. */
export const DESKTOP_EVENTS = {
  /** A call app holds the microphone: offer to record it. */
  callDetected: "pds://call-detected",
  /** « Enregistrer une réunion » from the menu bar: offer it, no call seen. */
  recordRequested: "pds://record-requested",
  /** The call app let the microphone go while recording. */
  callEnded: "pds://call-ended",
  /** Input level during a recording or a dictation, 0 to 1. */
  level: "pds://level",
  /** The recording card moved to another point of the screen. */
  placement: "pds://placement",
  /** The dictation shortcut: listening, or done and waiting for its text. */
  dictation: "pds://dictation",
} as const;

export type CallDetected = { service: string | null };
type Align = "start" | "center" | "end";
/** Where the recording card stands: a corner, or the middle of an edge. */
export type Placement = { x: Align; y: Align };
export type DictationState = { state: "listening" | "transcribing" };
export type Level = { level: number };
export type RecordingStatus = { elapsedMs: number; bytes: number };
export type InsertOutcome = "pasted" | "copied";

type Tauri = {
  core: {
    invoke<T>(command: string, args?: Record<string, unknown>): Promise<T>;
  };
  event: {
    listen<T>(
      event: string,
      handler: (event: { payload: T }) => void,
    ): Promise<() => void>;
  };
};

declare global {
  interface Window {
    __TAURI__?: Tauri;
  }
}

export const inDesktopApp = () =>
  typeof window !== "undefined" && window.__TAURI__ !== undefined;

/** Calls the app; rejects outside it (the page opened in a browser). */
export function invoke<T = void>(
  command: string,
  args?: Record<string, unknown>,
): Promise<T> {
  if (!window.__TAURI__) return Promise.reject(new Error("not in the Mac app"));
  return window.__TAURI__.core.invoke<T>(command, args);
}

/** Subscribes to an app event; returns the unsubscribe, for an effect's cleanup. */
export function listen<T>(event: string, handler: (payload: T) => void) {
  if (!window.__TAURI__) return () => {};
  const off = window.__TAURI__.event.listen<T>(event, (e) =>
    handler(e.payload),
  );
  return () => void off.then((stop) => stop());
}
