// « À décider » and a refused validation lead to the field itself, not to
// its section (audit of 29/11/2026: « un clic fait défiler jusqu'à la
// section, sans ouvrir le champ »). Client only: it reads the document.

const FIELD =
  'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"]';

/**
 * Scrolls to the element `id` (a FactRow's `id`, a field), opens it when it
 * is a row that opens on a click (FactRow `openOnRow`), then focuses its
 * first field once rendered, else the row itself. Nothing when the element
 * is not on the page.
 */
export function goToField(id: string) {
  const at = () => document.getElementById(id);
  const target = at();
  if (!target) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({
    behavior: reduce ? "auto" : "smooth",
    block: "center",
  });
  if (target instanceof HTMLButtonElement) target.click();
  // Two frames: the row's editor renders after the click.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const row = at();
      if (!row) return;
      const field = row.matches(FIELD)
        ? row
        : row.querySelector<HTMLElement>(FIELD);
      if (field) return field.focus({ preventScroll: true });
      if (!row.hasAttribute("tabindex") && !(row instanceof HTMLButtonElement))
        row.tabIndex = -1;
      row.focus({ preventScroll: true });
    }),
  );
}
