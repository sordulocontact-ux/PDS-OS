// Where the focus goes in the Dossier's cards (proto « Cartes », 04/12/2026):
// into a card once it opens, back to it once it closes, onto the first one
// in red after a sending. Client only (called from events).

/** A card's DOM id, stable from its son and its person. */
export const cardId = (scope: string, masterId: string, key: string) =>
  `${scope}-${masterId}-${key}`.replace(/[^a-z0-9-]/gi, "-");

const FOCUSABLE = "input, textarea, button, [tabindex]";

/** After the next paint: the card itself (closed) or its first control
 * (open); `fallback` when the card is gone (removed, dropped). */
export function focusCard(id: string, inside = false, fallback?: string) {
  requestAnimationFrame(() => {
    const card =
      document.getElementById(id) ??
      (fallback ? document.getElementById(fallback) : null);
    const target = inside ? card?.querySelector<HTMLElement>(FOCUSABLE) : card;
    target?.focus();
  });
}

/** After the next paint: the first card or field said in red. */
export function focusFirstMissing() {
  requestAnimationFrame(() => {
    const first = document.querySelector<HTMLElement>(
      "[data-missing], [aria-invalid='true']",
    );
    const target = first?.matches(FOCUSABLE)
      ? first
      : first?.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
  });
}
