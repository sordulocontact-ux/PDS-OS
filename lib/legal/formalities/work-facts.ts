// « L'œuvre » of the SACEM bulletin in words (proto V2, 02/01/2027): each
// information of the work as it reads, filled or generated. Pure,
// client-safe.

import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { DEP_DR_CHOICES } from "@/lib/legal/formalities/definition";
import { formatDay } from "@/lib/utils/day";

const fr = { legalBulletin, legalFormalities };

/** In the page's order; the last ones are added when they say something. */
export const WORK_KEYS = [
  "title",
  "performers",
  "first_exploitation",
  "arrangement",
  "genre",
  "duration",
  "dep_dr",
  "subtitle",
  "group_name",
  "iswc",
  "first_exploitation_place",
  "territories",
] as const;

export const workLabel = (key: string): string =>
  key === "first_exploitation"
    ? fr.legalBulletin.work.first
    : (fr.legalFormalities.fields[key] ?? key);

/** The value as read, "" when it says nothing. */
export function workText(key: string, value: unknown): string {
  const t = fr.legalFormalities;
  if (key === "arrangement") {
    const a = value as { scope?: string; detail?: string } | null;
    if (a?.scope === "all") return t.arrangementSegments.all;
    if (a?.scope !== "specific") return "";
    return [t.arrangementSegments.specific, a.detail?.trim()]
      .filter(Boolean)
      .join(" : ");
  }
  if (key === "dep_dr") {
    const choice = (value as { choice?: string } | null)?.choice;
    const known = DEP_DR_CHOICES.find((c) => c === choice);
    return known ? t.depDrChoices[known].label : "";
  }
  const text = typeof value === "string" ? value.trim() : "";
  return key === "first_exploitation" && /^\d{4}-\d{2}-\d{2}$/.test(text)
    ? formatDay(text)
    : text;
}
