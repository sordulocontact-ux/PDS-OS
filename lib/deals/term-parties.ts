import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { RightsValue } from "@/lib/deals/term-rights";
import type { TermParty } from "@/lib/deals/term-shares";
import type { TermFormat, TermValue } from "@/lib/deals/terms";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import type { Database } from "@/lib/supabase/database.types";
import { normalizeSearch } from "@/lib/utils/search";

type Client = SupabaseClient<Database>;

/** The deal's artist as a split names it (its name, else « L'artiste »). */
export async function dealArtistName(
  supabase: Client,
  dealId: string,
): Promise<string> {
  const { data } = await supabase
    .from("deals")
    .select("artist:artists!deals_artist_same_org(name)")
    .eq("id", dealId)
    .maybeSingle();
  return data?.artist?.name?.trim() || dealTerms.parties.artistFallback;
}

/** The artist's publisher, a contact, named by the Réseau (null: unknown
 * to the reader). */
async function withPublisherName(
  supabase: Client,
  value: RightsValue,
): Promise<RightsValue | null> {
  const p = value.publisher;
  if (p.kind !== "contact") return value;
  const { data } = await supabase
    .from("network_contacts")
    .select("id, name")
    .eq("id", p.contactId)
    .maybeSingle();
  return data ? { ...value, publisher: { ...p, name: data.name } } : null;
}

/**
 * A split's parties named by the database, never by what the form sent: the
 * deal's artist by the deal, a contact by the Réseau (read with the user's
 * session: a contact the reader does not see is refused); the artist's
 * publisher too. Null when a contact is unknown. Any other format passes as
 * it is.
 */
export async function withPartyNames(
  supabase: Client,
  dealId: string,
  format: TermFormat,
  value: TermValue,
): Promise<TermValue | null> {
  if (format === "rights")
    return withPublisherName(supabase, value as RightsValue);
  if (format !== "parties") return value;
  const shares = (value as TermValue<"parties">).shares;
  const ids = shares.flatMap((s) =>
    s.party?.kind === "contact" ? [s.party.contactId] : [],
  );
  const [artist, { data: contacts }] = await Promise.all([
    shares.some((s) => s.party?.kind === "artist")
      ? dealArtistName(supabase, dealId)
      : Promise.resolve(""),
    ids.length > 0
      ? supabase.from("network_contacts").select("id, name").in("id", ids)
      : Promise.resolve({ data: [] as { id: string; name: string }[] }),
  ]);
  const names = new Map((contacts ?? []).map((c) => [c.id, c.name]));
  const named = shares.map((s) => {
    const party: TermParty | null =
      s.party?.kind === "artist"
        ? { kind: "artist", name: artist }
        : s.party?.kind === "contact"
          ? names.has(s.party.contactId)
            ? {
                kind: "contact",
                contactId: s.party.contactId,
                name: names.get(s.party.contactId) as string,
              }
            : null
          : s.party;
    return { ...s, party };
  });
  if (named.some((s) => s.party === null)) return null;
  return { shares: named } as TermValue;
}

/**
 * The contacts of the Réseau a call names, by their exact name (accents and
 * case aside), one each: a name shared by two contacts, or by none, stays
 * unknown (PO never guesses who).
 */
export async function contactsNamed(
  supabase: Client,
  names: string[],
): Promise<Map<string, { id: string; name: string }>> {
  const found = new Map<string, { id: string; name: string }>();
  const wanted = [...new Set(names.map(normalizeSearch).filter(Boolean))];
  if (wanted.length === 0) return found;
  const { data, error } = await supabase
    .from("network_contacts")
    .select("id, name")
    .is("archived_at", null)
    .limit(2000);
  if (error) console.error("contactsNamed:", error.message);
  const byName = new Map<string, { id: string; name: string }[]>();
  for (const c of data ?? []) {
    const key = normalizeSearch(c.name);
    if (wanted.includes(key)) byName.set(key, [...(byName.get(key) ?? []), c]);
  }
  for (const [key, list] of byName)
    if (list.length === 1) found.set(key, list[0]);
  return found;
}
