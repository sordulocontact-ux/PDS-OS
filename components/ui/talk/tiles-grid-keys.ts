import { TILE } from "@/components/ui/answer-tiles";

/** Digits choose a tile, arrows move in the grid (two columns at most). */
export function gridKeys(e: React.KeyboardEvent<HTMLElement>) {
  const t = e.target as HTMLElement;
  if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)
    return;
  const tiles = [
    ...e.currentTarget.querySelectorAll<HTMLElement>(`[${TILE}]`),
  ];
  if (/^[1-9]$/.test(e.key)) {
    const tile = tiles[Number(e.key) - 1];
    if (!tile) return;
    e.preventDefault();
    tile.click();
    tile.focus();
    return;
  }
  const at = tiles.indexOf(t);
  if (at < 0) return;
  const grid = t.parentElement;
  const cols =
    grid && getComputedStyle(grid).gridTemplateColumns.split(" ").length;
  const step = {
    ArrowRight: 1,
    ArrowLeft: -1,
    ArrowDown: cols || 1,
    ArrowUp: -(cols || 1),
  }[e.key];
  if (!step) return;
  e.preventDefault();
  tiles[Math.min(tiles.length - 1, Math.max(0, at + step))]?.focus();
}
