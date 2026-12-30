import "server-only";

import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { sendMisses, type SendMiss } from "@/lib/legal/splits/send-check";
import { withPrivateDetails } from "@/lib/network/private-details";
import type { createClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

/** The Réseau addresses of some contacts the viewer may read (a private
 * contact's only for whoever may read it), by contact. */
export async function contactEmails(
  supabase: Client,
  ids: string[],
): Promise<Map<string, string>> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return new Map();
  const { data, error } = await supabase
    .from("network_contacts")
    .select("id, email, private_owner_person_id")
    .in("id", unique);
  if (error) console.error("contactEmails:", error.message);
  const { rows } = await withPrivateDetails(supabase, data ?? []);
  return new Map(
    rows.flatMap((c) => (c.email?.trim() ? [[c.id, c.email.trim()]] : [])),
  );
}

/** Why the lines cannot be sent yet (spec PDS of 15/12/2026, § 5): not
 * 100 % exactly, or a right holder PDS OS cannot e-mail; null when they can. */
export async function missesOf(
  supabase: Client,
  lines: Array<{
    name: string;
    house: boolean;
    contactId: string | null;
    units: number;
  }>,
): Promise<{ ok: false; error: string; misses: SendMiss[] } | null> {
  const emails = await contactEmails(
    supabase,
    lines.flatMap((l) => (l.contactId ? [l.contactId] : [])),
  );
  const misses = sendMisses(
    lines.map((l) => ({
      ...l,
      reachable: l.contactId ? emails.has(l.contactId) : false,
    })),
  );
  if (misses.length === 0) return null;
  return {
    ok: false,
    error: legalSplits.send.blocked(misses.length),
    misses,
  };
}
