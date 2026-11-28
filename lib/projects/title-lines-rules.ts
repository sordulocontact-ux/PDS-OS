// What a collective's title line says (Ibé's feedback « PDS MIC 3 », subject
// 01): its audio in a word, its credits in a word, the group it belongs to.
// Pure and client-safe; every state is read from the files and the credits
// recorded, never from PO (CLAUDE.md, rule 6).

import type { AudioState } from "@/lib/catalog/title-rules";
import type { TitleAudioStatus } from "@/lib/master-workflow/title-audio";
import { masterNameOf, type ProjectTitle } from "@/lib/projects/title-rules";
import type { Tone } from "@/lib/ui/state-tones";

/** « Sans fichier », « Maquette », « Mix », « Master à contrôler », « Master final ». */
export type TitleAudioWord = "none" | "demo" | "mix" | "to_check" | "final";

/** The title's audio in a word, from `titleAudioStatus`: the master final
 * wins, then the one received to check, else the point of departure. */
export function titleAudioWord(
  status: TitleAudioStatus | null,
  hasFile: boolean,
): { word: TitleAudioWord; tone: Tone } {
  if (!status || (!hasFile && status.source === "missing"))
    return { word: "none", tone: "neutral" };
  if (status.master === "final") return { word: "final", tone: "success" };
  if (status.master === "to_check")
    return { word: "to_check", tone: "warning" };
  // The word says the file; its tone, that its source awaits a confirmation.
  const word = status.start === "mix" ? "mix" : "demo";
  if (status.source === "to_confirm" || status.reopened)
    return { word, tone: "warning" };
  return { word, tone: word === "mix" ? "info" : "neutral" };
}

/** The duration shown for a title: its master final's, else its newest
 * audio's (a file of any state), in seconds; null without a file. */
export function titleDuration(
  files: Array<{
    audioState: AudioState;
    durationSeconds: number | null;
    createdAt: string;
  }>,
): number | null {
  const timed = files
    .filter((f) => f.durationSeconds)
    .toSorted(
      (a, b) =>
        Number(b.audioState === "final_master") -
          Number(a.audioState === "final_master") ||
        b.createdAt.localeCompare(a.createdAt),
    );
  return timed[0]?.durationSeconds ?? null;
}

/** A title's credits: all there, a composer or an author missing, or no
 * composer at all. The SACEM bulletin lists composers and authors, so a
 * title needs a composer and an author (or lyricist); an arranger alone
 * is neither. An instrumental title (ticked on its credits, Sacha
 * 28/11/2026) has no lyrics: a composer is enough. */
export type TitleCreditsState = "complete" | "to_complete" | "no_composer";

export function titleCreditsState(
  roles: readonly string[],
  instrumental = false,
): TitleCreditsState {
  if (!roles.includes("composer")) return "no_composer";
  return instrumental || roles.includes("lyricist")
    ? "complete"
    : "to_complete";
}

export const creditsTone: Record<TitleCreditsState, Tone> = {
  complete: "success",
  to_complete: "warning",
  no_composer: "warning",
};

/** The real titles first; then the titles still to be named (and their
 * proposed guests); the abandoned ones apart. */
export type TitleGroup = "real" | "to_name" | "abandoned";

export function titleGroupOf(
  title: Pick<ProjectTitle, "status" | "workingTitle" | "master">,
): TitleGroup {
  if (title.status === "abandoned") return "abandoned";
  return title.workingTitle || masterNameOf(title.master) ? "real" : "to_name";
}
