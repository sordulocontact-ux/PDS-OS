"use client";

import { useEffect, useState } from "react";

// The empty slot ModuleHeader keeps after its actions (« Qui fait quoi »):
// a step's own « ⋯ » (StepTools) is portalled there, so that every module
// gets it in its head without its frame passing it (audit des parcours,
// CODER.md 05/12/2026). The page's own header first: the project layout's
// default one stays in the DOM, hidden, when a page renders its own
// (docs/ARCHITECTURE.md § 3 ter).
// Only once hydrated (`data-ready`, ModuleMenuSlot): a portal into a slot
// React has not hydrated yet breaks the hydration.
const SLOT = "[data-module-menu][data-ready]";

function findSlot(): HTMLElement | null {
  return (
    document.querySelector<HTMLElement>(
      `[data-project-header="page"] ${SLOT}`,
    ) ??
    document.querySelector<HTMLElement>(
      `[data-project-header="default"] ${SLOT}`,
    ) ??
    document.querySelector<HTMLElement>(SLOT)
  );
}

/** The header's slot, or null while there is none (then the caller draws
 * its menu in place). Follows the header when it is swapped (ProjectFresh
 * replaces it once the project's facts are read). */
export function useModuleMenuSlot(): HTMLElement | null {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const update = () =>
      setSlot((current) => {
        const next = findSlot();
        return next === current ? current : next;
      });
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-ready"],
    });
    return () => observer.disconnect();
  }, []);
  return slot;
}
