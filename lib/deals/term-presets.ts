// The usual answers of a term, offered in sight in the form of a deal
// (« Monde », « 5 ans », « 18 % »), « Autre » opening its field. Client-safe.

import type { DealTerm } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";

const t = dealNegotiation.presets;

/** As typed in the field of « Autre »: a share without its sign. Null: a term
 * with no usual answer. */
export function termPresets(
  term: Pick<DealTerm, "key" | "format">,
): readonly string[] | null {
  if (term.format === "percent") return t.royalties;
  if (term.format !== "text") return null;
  if (term.key === "territories") return t.territories;
  if (term.key === "duration") return t.durations;
  return null;
}
