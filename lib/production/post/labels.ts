// Names the code writes for the postproduction: a version, a timecode. Client-safe.

import { productionPost } from "@/lib/i18n/fr/production-post";
import { formatTimecode } from "@/lib/production/post/timecode";
import type { PostVersion } from "@/lib/production/post/types";

const fr = { productionPost };

const t = fr.productionPost;

/** The version's name: « V3 » or « V3 · Montage final ». */
export const versionName = (v: Pick<PostVersion, "number" | "label">) =>
  v.label ? t.versions.named(v.number, v.label) : t.versions.name(v.number);

/** « 01:24 », or « Général » for a comment without a timecode. */
export const timecodeLabel = (ms: number | null) =>
  ms === null ? t.comments.general : formatTimecode(ms);
