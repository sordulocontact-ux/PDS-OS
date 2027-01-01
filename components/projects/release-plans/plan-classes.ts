import type { ReleaseState } from "@/lib/projects/title-plan/queries";

// The quiet lines of a title's plan, and its release's tone.
export const caption =
  "text-[length:var(--type-caption)] leading-[var(--type-caption-lh)] text-[color:var(--text-tertiary)]";
export const secondary = "text-[color:var(--text-secondary)]";

export const releaseTone = {
  planned: "neutral",
  delivered: "info",
  online: "success",
} as const satisfies Record<ReleaseState, string>;
