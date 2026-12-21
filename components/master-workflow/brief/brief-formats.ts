// The delivery formats of the Brief: the database keeps them as one line of
// text (`delivery_formats`), the Brief shows them as chips. Pure, client-safe.

/** The line's separator; a comma is not one (« 44,1 kHz »). */
const SEPARATOR = /\s*(?:·|;|\n)\s*/;

/** The formats written in the Brief's line, in order, without doubles. */
export function parseFormats(line: string | null): string[] {
  return [
    ...new Set(
      (line ?? "")
        .split(SEPARATOR)
        .map((format) => format.trim())
        .filter(Boolean),
    ),
  ];
}

/** The formats as the line the Brief keeps; nothing chosen, no line. */
export const joinFormats = (formats: readonly string[]): string | null =>
  formats.length > 0 ? formats.join(" · ") : null;
