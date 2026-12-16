// « Maintenant » that leads to a zone of the page the reader is already on
// (Sacha 15/12/2026: « je suis déjà sur la page, je voudrais que ça me montre
// la zone en bleu »): scrolled to, then outlined in blue for a moment
// (`.zone-flash`, app/globals.css). Client only: it reads the document.

/** Scrolls to the element `id` and outlines it in blue for a moment.
 * Nothing when it is not on the page. */
export function showZone(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({
    behavior: reduce ? "auto" : "smooth",
    block: "start",
  });
  // Again from the start when clicked twice.
  target.classList.remove("zone-flash");
  void target.offsetWidth;
  target.classList.add("zone-flash");
  target.addEventListener(
    "animationend",
    () => target.classList.remove("zone-flash"),
    { once: true },
  );
}
