import type { FileUIPart } from "ai";

import type { PoLink } from "@/lib/assistant/links";

/** What PO's box sends: the text, its images and the PDS OS records it
 * links (the « + » and « @ », 01/12/2026). */
export type Question = { text: string; images: FileUIPart[]; links: PoLink[] };

/** A question to PO as the AI SDK sends it: its text, its images (an image
 * alone is a question too, docs/ASSISTANT.md § 2 quinquies), its links in
 * the message's metadata (named again by the server). */
export function questionOf({ text, images, links }: Question) {
  const metadata = links.length > 0 ? { links } : undefined;
  if (images.length === 0) return { text, metadata };
  return text ? { text, files: images, metadata } : { files: images, metadata };
}
