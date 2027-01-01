// Several short things kept by the database as one line of text and shown as
// chips: the delivery formats of the Brief du Master, the format of a Fiche
// (« Reel · Story »). Pure, client-safe.

/** The line's separator; a comma is not one (« 44,1 kHz »). */
const SEPARATOR = /\s*(?:·|;|\n)\s*/;

/** What the line holds, in order, without doubles. */
export function parseDotList(line: string | null): string[] {
  return [
    ...new Set(
      (line ?? "")
        .split(SEPARATOR)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

/** The line to keep; nothing chosen, no line. */
export const joinDotList = (items: readonly string[]): string | null =>
  items.length > 0 ? items.join(" · ") : null;
