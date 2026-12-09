"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Échap closes the open line of a point (docs/VISION-UX.md rule 24): back
 * to the point's address, the page where it is. Not while typing, nor
 * while a dialog or a menu above it takes the key. */
export function CloseOnEscape({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      if (document.querySelector('[role="dialog"], [role="menu"]')) return;
      router.push(href, { scroll: false });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [href, router]);
  return null;
}
