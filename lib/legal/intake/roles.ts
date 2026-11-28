// A beatmaker is a compositeur·rice (possibly a producteur·rice musical·e),
// never a réalisateur·rice (retours d'Ibé « PDS MIC 3 », 04: PO turned
// « beatmaker » into « Réalisateur·rice »). The catalog's `producer` credit
// is the réalisateur·rice: a person the answer calls a beatmaker gets
// `composer` instead, whatever the model read. Pure.

import type { PersonRole } from "@/lib/legal/intake/types";

// « beatmaker », « beat maker », « beatmakeuse », « beatmaking ».
const BEATMAKER = /\bbeat[\s-]?mak(?:er|euse|eur|ing)s?\b/i;

/** Says the words call the person a beatmaker. */
export const saysBeatmaker = (text: string | null | undefined) =>
  BEATMAKER.test(text ?? "");

/** The roles of a person the answer calls a beatmaker: composer, never
 * producer or co-producer (réalisation); the others kept. */
export function beatmakerRoles(roles: readonly PersonRole[]): PersonRole[] {
  const kept = roles.filter((r) => r !== "producer" && r !== "co_producer");
  return kept.includes("composer") ? kept : ["composer", ...kept];
}
