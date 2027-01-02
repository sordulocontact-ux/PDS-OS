// The agreed terms a contract template has no place for, computed by code and
// said before the contract leaves. Client-safe, pure.

import { dealFieldOf } from "@/lib/legal/contracts/fields";

/** `deal.<term>` holds a term, `remuneration` what pays the person. */
export function absentTerms(
  said: Array<{ key: string; label: string }>,
  payKey: string | null,
  fields: string[],
): string[] {
  return said
    .filter(
      (term) =>
        !fields.includes(dealFieldOf(term.key)) &&
        !(term.key === payKey && fields.includes("remuneration")),
    )
    .map((term) => term.label);
}
