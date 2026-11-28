// « Votre rôle sur le titre » (PDS MIC 3, 07): the fiche's one role
// question. What the person ticks is a pick; the roles of the definition
// (FormRole) and the contribution's category are derived from the picks, so
// nothing stored changes shape. Pure and client-safe.

import type { FormRole } from "@/lib/legal/forms/definition";

// Asked first, in the maquette's order.
export const MAIN_PICKS = [
  "composer",
  "author",
  "main",
  "featuring",
  "musician",
  "backing_vocalist",
] as const;

// Behind « Autre rôle ».
export const MORE_PICKS = [
  "arranger",
  "producer",
  "label",
  "provider",
  "studio",
  "lawyer",
  "publisher",
  "other",
] as const;

export type RolePick =
  (typeof MAIN_PICKS)[number] | (typeof MORE_PICKS)[number];

/** The roles of the definition a set of picks opens (main and featuring
 * are both a performer). */
export function rolesOfPicks(picks: readonly RolePick[]): FormRole[] {
  const roles = picks.map((pick): FormRole =>
    pick === "main" || pick === "featuring" ? "performer" : pick,
  );
  return [...new Set(roles)];
}

/** The ticked picks of a person whose roles and category are known. */
export function picksOfRoles(
  roles: readonly FormRole[],
  category: string | undefined,
): RolePick[] {
  const picks = roles.map((role): RolePick =>
    role === "performer"
      ? category === "featuring"
        ? "featuring"
        : "main"
      : role,
  );
  return [...new Set(picks)];
}

// The category kept on the contribution: the first of these the picks hold.
const CATEGORY_OF: [RolePick, string][] = [
  ["main", "main"],
  ["featuring", "featuring"],
  ["composer", "composer"],
  ["musician", "musician"],
  ["backing_vocalist", "backing"],
  ["other", "other"],
];

/** The category these picks give, or null (an arranger alone has none). */
export function categoryOfPicks(picks: readonly RolePick[]): string | null {
  return CATEGORY_OF.find(([pick]) => picks.includes(pick))?.[1] ?? null;
}
