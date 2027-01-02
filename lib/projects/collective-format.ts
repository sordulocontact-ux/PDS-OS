// The single « Format » of a collective in the project form (Sacha
// 02/01/2027): it says the type too. Client-safe, pure.

import {
  isMusicFormat,
  type ContentMode,
  type MusicFormat,
  type ProjectType,
} from "@/lib/projects/types";

/** « pds_mic » = the PDS Mic model; « one_off » and « content:<id> » only
 * come from a project or a draft made before. */
export type CollectiveFormat =
  "pds_mic" | "one_off" | `content:${string}` | MusicFormat;

/** The formats offered to a new collective; PDS Mic when it exists. */
export function offeredCollectiveFormats(
  modelFormatId: string | null,
): CollectiveFormat[] {
  const music: CollectiveFormat[] = ["album", "mixtape", "compilation"];
  return modelFormatId ? ["pds_mic", ...music] : music;
}

type Kind = {
  type: ProjectType | null;
  musicFormat?: MusicFormat | null;
  contentMode?: ContentMode | null;
  contentFormatId?: string | null;
};

/** What the form opens on: an existing collective or draft keeps its value,
 * never converted; else the model (Album when it does not exist). */
export function initialCollectiveFormat(
  saved: Kind & { collective?: boolean },
  modelFormatId: string | null,
): CollectiveFormat {
  const fallback = modelFormatId ? "pds_mic" : "album";
  if (!saved.collective) return fallback;
  if (saved.type === "music_release")
    return isMusicFormat(saved.musicFormat) ? saved.musicFormat : "album";
  if (saved.type !== "content") return fallback;
  if (saved.contentMode === "one_off") return "one_off";
  if (saved.contentFormatId && saved.contentFormatId !== modelFormatId)
    return `content:${saved.contentFormatId}`;
  return fallback;
}

/** What the chosen format sends: the same fields as any project. */
export function collectiveKind(
  format: CollectiveFormat,
  modelFormatId: string | null,
) {
  if (isMusicFormat(format))
    return {
      type: "music_release" as const,
      musicFormat: format,
      contentMode: null,
      contentFormatId: null,
    };
  return {
    type: "content" as const,
    musicFormat: null,
    contentMode: (format === "one_off" ? "one_off" : "format") as ContentMode,
    contentFormatId:
      format === "pds_mic"
        ? modelFormatId
        : format === "one_off"
          ? null
          : format.slice("content:".length),
  };
}
