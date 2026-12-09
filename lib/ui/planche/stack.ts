// A busy week on the Planche: the cards of one lane are stacked in rows so
// that none covers another (proto briefs-moins-algo.html, « semaine
// chargée »). The earliest first; each goes on the first row where it
// fits after the card before it. Pure, import-free (scripts/planche.test.mjs).

export const CARD_GAP = 6;

/** The row of each card (by its key), and how many rows the lane needs. */
export function stackRows(
  cards: { key: string; left: number }[],
  width: number,
  gap = CARD_GAP,
): { rows: Map<string, number>; count: number } {
  const ends: number[] = [];
  const rows = new Map<string, number>();
  for (const c of [...cards].sort((a, b) => a.left - b.left)) {
    let row = ends.findIndex((end) => c.left >= end + gap);
    if (row < 0) {
      ends.push(0);
      row = ends.length - 1;
    }
    ends[row] = c.left + width;
    rows.set(c.key, row);
  }
  return { rows, count: Math.max(1, ends.length) };
}
