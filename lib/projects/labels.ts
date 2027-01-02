// How a project's kind reads everywhere (list, header, overview):
// "Musical · EP", "PDS Mic", "Contenu · Contenu ponctuel".

import { shell } from "@/lib/i18n/fr/shell";
import {
  MUSIC_FORMATS,
  type MusicFormat,
  type ProjectType,
} from "@/lib/projects/types";

const fr = { shell };

export type ProjectKind = {
  type: ProjectType;
  musicFormat: MusicFormat | null;
  contentFormatName: string | null;
};

/** The part after the type ("EP", "PDS Mic"); null when there is none. */
export function projectFormatLabel(project: ProjectKind): string | null {
  if (project.type === "music_release")
    return project.musicFormat
      ? fr.shell.musicFormats[project.musicFormat]
      : null;
  if (project.type === "content")
    return (
      project.contentFormatName ??
      fr.shell.newProject.fields.contentModes.one_off
    );
  return null;
}

export function projectKindLabel(project: ProjectKind): string {
  // « PDS Mic » alone: its type, a content, is not offered yet.
  if (project.type === "content" && project.contentFormatName)
    return project.contentFormatName;
  const type = fr.shell.projectTypes[project.type];
  const format = projectFormatLabel(project);
  return format ? `${type} · ${format}` : type;
}

/** Its kind in one word, for a list ("Single", "PDS Mic", "Événement"): the
 * format says the type too. A musical project of an unnamed format reads
 * "Musical", never "Autre" alone. */
export function projectKindTag(project: ProjectKind): string {
  const type = fr.shell.projectTypes[project.type];
  if (project.type === "music_release" && project.musicFormat === "other")
    return type;
  return projectFormatLabel(project) ?? type;
}

/** The kinds a list holds, each once: the music's from single to
 * compilation, then the contents by name, then the events. */
export function projectKindTags(projects: ProjectKind[]): string[] {
  const rank = (p: ProjectKind) =>
    p.type === "music_release"
      ? MUSIC_FORMATS.indexOf(p.musicFormat ?? "other")
      : MUSIC_FORMATS.length + (p.type === "content" ? 0 : 1);
  const sorted = projects
    .map((p) => ({ tag: projectKindTag(p), rank: rank(p) }))
    .sort((a, b) => a.rank - b.rank || a.tag.localeCompare(b.tag, "fr"));
  return [...new Set(sorted.map((p) => p.tag))];
}

type Dated = { type: ProjectType | null; collective: boolean };

/** Whether its date is a release: a musical project, or a collective. */
export function isReleaseDated({ type, collective }: Dated): boolean {
  return type === "music_release" || collective;
}

/** The project's date, one name everywhere: the release a musical project or
 * a collective aims for, the due date of any other. */
export function projectDateLabel(project: Dated): string {
  const t = fr.shell.projectDate;
  return isReleaseDated(project) ? t.music_release : t.other;
}
