// The elements of a long text in a card of a brief (Ibé, 09/12/2026, D2):
// « clearance de l'extrait ; relations presse ; … » read as a list, not as
// one block. Cut by the code, never by the AI. Pure: `BulletText`
// (components/ui/bullet-text.tsx) draws it, `scripts/bullet-items.test.mjs`
// tests it.

// A line's own marker: a dash or a dot, « 1. » or « 2) ».
const MARKER = /^(?:[-–—•*·▪◦]|\d{1,2}[.)])\s+/;

/** `text` cut at the semicolons that are not inside brackets. */
function bySemicolon(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "(" || c === "[") depth++;
    else if ((c === ")" || c === "]") && depth > 0) depth--;
    else if (c === ";" && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}

const tidy = (item: string) =>
  item
    .replace(MARKER, "")
    .trim()
    .replace(/[;,]\s*$/, "")
    .trim();

/**
 * The elements of `text` when it holds several — one per line (a marker
 * before it is dropped) or, on a single line, separated by « ; » — else
 * null: a text in one piece stays a paragraph. Never cut at a comma (too
 * many false cuts).
 */
export function bulletItems(text: string): string[] | null {
  const lines = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const pieces =
    lines.length > 1 ? lines : lines.flatMap((line) => bySemicolon(line));
  const items = pieces.map(tidy).filter(Boolean);
  return items.length > 1 ? items : null;
}
