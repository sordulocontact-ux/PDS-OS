// « Montage » with one editor (lib/production/post/montage-actions.ts): what
// the screen shows, from what people recorded. Client-safe, pure.

import { formatDay } from "@/lib/utils/day";
import type { PostReference, PostVersion } from "@/lib/production/post/types";

/** What the editor is given to work from, the same on both pages. */
export type MontageReference = {
  key: string;
  // Added here, so removed here; null: the Conception's.
  id: string | null;
  kind: "link" | "file" | "note";
  title: string | null;
  url: string | null;
  note: string | null;
};

const https = (url: string | null) =>
  url && /^https:\/\/\S+$/.test(url) ? url : null;

/** The Conception's references (the Fiche handed over, then the links noted
 * for this deliverable), then those added for the edit. */
export function montageReferences(input: {
  fiche: {
    title: string | null;
    url: string | null;
    fileName: string | null;
    note: string | null;
  }[];
  brief: { url: string; note: string | null }[];
  own: PostReference[];
}): MontageReference[] {
  const urls = new Set(input.fiche.flatMap((r) => (r.url ? [r.url] : [])));
  return [
    ...input.fiche.map((r, i) => ({
      key: `fiche-${i}`,
      id: null,
      kind: r.url
        ? ("link" as const)
        : r.fileName
          ? ("file" as const)
          : ("note" as const),
      title: r.title ?? r.fileName,
      url: https(r.url),
      note: r.note,
    })),
    ...input.brief
      .filter((r) => !urls.has(r.url))
      .map((r, i) => ({
        key: `brief-${i}`,
        id: null,
        kind: "link" as const,
        title: null,
        url: https(r.url),
        note: r.note,
      })),
    ...input.own.map((r) => ({
      key: r.id,
      id: r.id,
      kind: r.kind,
      title: r.title ?? r.file?.fileName ?? null,
      url: r.kind === "link" ? r.url : (r.file?.href ?? null),
      note: r.note,
    })),
  ];
}

/** « 25/02/2027 »: a day in a sentence. */
export const shortDay = (value: string) => formatDay(value, { weekday: false });

const VIDEO = /\.(mp4|m4v|mov|webm)$/i;

/** The version's video played on the page: a file the browser reads; a link
 * opens where it is (Vimeo, Drive, Frame.io). */
export const playable = (v: Pick<PostVersion, "file">) =>
  v.file?.href && VIDEO.test(v.file.fileName) ? v.file.href : null;
