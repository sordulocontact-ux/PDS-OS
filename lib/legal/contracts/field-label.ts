// A field's name in words, never its variable (test PDS Mic C2: « titre.nom
// manque »). A field the app does not know reads from its id and is typed by
// hand on the contract. Client-safe.

import { legalContracts } from "@/lib/i18n/fr/legal-contracts";

export function contractFieldLabel(id: string): string {
  const known = (legalContracts.fields as Record<string, string>)[id];
  if (known) return known;
  const [last, ...parents] = id.split(".").reverse();
  const words = (s: string) => s.replace(/_+/g, " ").trim();
  const name = words(last ?? id);
  const said = name.charAt(0).toUpperCase() + name.slice(1);
  return parents.length
    ? `${said} (${words(parents.reverse().join(" "))})`
    : said;
}
