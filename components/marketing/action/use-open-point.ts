"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { POINT_SLUGS } from "@/lib/marketing/actions/href";
import type { ActionPointKey } from "@/lib/marketing/actions/types";

/**
 * After the gesture that ends a point of an action's page (« Lancer la
 * campagne », « Clore les dépôts »), opens the point it leads to. Without it
 * the address kept `?etape=preparer` and the page stayed on the point just
 * done: « Lancer l'activation » seemed to do nothing (lot 6, found on
 * 07/12/2026). Elsewhere (an activation's own page), nothing moves.
 */
export function useOpenPoint() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  return (from: ActionPointKey, to: ActionPointKey) => {
    if (!path.includes("/marketing/actions/")) return;
    const asked = params.get("etape");
    if (asked !== null && asked !== POINT_SLUGS[from]) return;
    const next = new URLSearchParams(params);
    next.set("etape", POINT_SLUGS[to]);
    router.replace(`${path}?${next}`, { scroll: false });
  };
}
