/**
 * Text as a search compares it: case and accents do not count
 * (« dep » finds « Ajouter une dépense »).
 */
export function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}
