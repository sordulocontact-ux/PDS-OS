// "Nova Kessel" → "NK", "Angèle" → "AN".
export function initials(name: string): string {
  // Array.from: code points, so an accented or emoji initial stays whole.
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => Array.from(word));
  if (words.length === 0) return "";
  const letters =
    words.length > 1
      ? [words[0][0], words[words.length - 1][0]]
      : words[0].slice(0, 2);
  return letters.join("").toUpperCase();
}
