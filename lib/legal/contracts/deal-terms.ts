import "server-only";

import { centsOf, loadSaidTerms, payTerm } from "@/lib/deals/said-terms";
import { formatTermValue } from "@/lib/deals/term-format";
import type { DealKind } from "@/lib/deals/types";
import { dealFieldOf } from "@/lib/legal/contracts/fields";
import { createClient } from "@/lib/supabase/server";

export type LinkedDealTerms = {
  values: Record<string, string>;
  feeCents: number | null;
};

/**
 * The terms of the deal of the module Business linked to each person of a
 * project's agreements (audit du Juridique du 04/12/2026, lot 3: a « Contrat
 * d'artiste » asks a duration, an exclusivity… that no source of a project
 * gives): the deal whose counterpart is their contact, or whose artist is
 * theirs, this project's first, not abandoned; its validated memo's terms,
 * else its terms already written. As {{deal.<term>}} values and the amount
 * that pays them (the contract's fee, prefilled), by contact.
 * Each stays correctable in the contract (typed_values win). Read with the
 * viewer's session: a deal they cannot see gives nothing.
 */
export async function linkedDealTerms(
  projectId: string,
  contacts: Array<{ id: string; artistId: string | null }>,
): Promise<Map<string, LinkedDealTerms>> {
  const out = new Map<string, LinkedDealTerms>();
  if (contacts.length === 0) return out;
  const supabase = await createClient();
  const ids = contacts.map((c) => c.id);
  const artists = contacts.flatMap((c) => (c.artistId ? [c.artistId] : []));
  const filters = [`counterpart_contact_id.in.(${ids.join(",")})`];
  if (artists.length > 0) filters.push(`artist_id.in.(${artists.join(",")})`);
  const { data, error } = await supabase
    .from("deals")
    .select("id, kind, project_id, counterpart_contact_id, artist_id")
    .or(filters.join(","))
    .is("abandoned_at", null)
    .order("updated_at", { ascending: false });
  if (error) {
    console.error("linkedDealTerms:", error.message);
    return out;
  }
  const deals = data ?? [];
  const chosen = new Map<string, (typeof deals)[number]>();
  for (const contact of contacts) {
    const theirs = deals.filter(
      (d) =>
        d.counterpart_contact_id === contact.id ||
        (contact.artistId !== null && d.artist_id === contact.artistId),
    );
    const deal =
      theirs.find((d) => d.project_id === projectId) ??
      theirs.find((d) => d.project_id === null) ??
      null;
    if (deal) chosen.set(contact.id, deal);
  }
  await Promise.all(
    [...chosen.entries()].map(async ([contactId, deal]) => {
      const said = await loadSaidTerms(deal.id, deal.kind as DealKind);
      const values: Record<string, string> = {};
      for (const term of said) {
        const value = formatTermValue(term.format, term.value);
        if (value) values[dealFieldOf(term.key)] = value;
      }
      const feeCents = centsOf(payTerm(said)?.value ?? null);
      out.set(contactId, { values, feeCents });
    }),
  );
  return out;
}
