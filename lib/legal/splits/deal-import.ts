import "server-only";

import { parseTermValue } from "@/lib/deals/term-format";
import type {
  RightsPublisher,
  RightsRole,
  RightsValue,
} from "@/lib/deals/term-rights";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import type { SplitLine } from "@/lib/legal/splits/queries";
import { isCreatorRole, type CreatorRole } from "@/lib/legal/splits/shares";
import { createClient } from "@/lib/supabase/server";
import { normalizeSearch } from "@/lib/utils/search";

const fr = { legalSplits };

// The position of an artist negotiated in their deal, taken into the
// Répartition of the title (spec PDS of 15/12/2026, § 1 question 2, § 5:
// « PO importe les lignes déjà négociées dans le deal, mais elles restent
// identifiables comme issues du deal », § 11: « sans ressaisie »). Only the
// first proposal takes it: never a draft nor a version already written.

/** What the deal of one artist of a title says (term `songwriting_split`). */
export type DealPosition = {
  dealId: string;
  name: string;
  // The artist's name, when their contact of the Réseau has another one.
  artistName: string | null;
  contactId: string | null;
  role: RightsRole;
  creatorUnits: number;
  publisher: RightsPublisher;
  publisherUnits: number | null;
};

const LIVE = ["proposed", "invited", "confirmed"];

/**
 * The deal positions of each title of a project, by master: the living
 * (not abandoned) music deal of each artist's participation in the title,
 * its term « Droits d'auteur et édition de l'artiste » when the artist's
 * share is written. Read with the viewer's session (RLS): a deal they cannot
 * read gives nothing, as a title outside a collective (no participation).
 */
export async function loadDealPositions(
  projectId: string,
  masterIds: string[],
): Promise<Map<string, DealPosition[]>> {
  const out = new Map<string, DealPosition[]>();
  if (masterIds.length === 0) return out;
  const supabase = await createClient();
  const { data: parts, error } = await supabase
    .from("title_participations")
    .select(
      "id, artist_id, project_titles!title_participations_title!inner(master_id, status), artist:artists!title_participations_artist_same_org(name)",
    )
    .eq("project_id", projectId)
    .in("status", LIVE)
    .neq("project_titles.status", "abandoned")
    .in("project_titles.master_id", masterIds);
  if (error) console.error("loadDealPositions participations:", error.message);
  if (!parts?.length) return out;

  const [deals, contacts] = await Promise.all([
    supabase
      .from("deals")
      .select("id, participation_id")
      .in(
        "participation_id",
        parts.map((p) => p.id),
      )
      .eq("kind", "music")
      .is("abandoned_at", null)
      .order("updated_at", { ascending: false }),
    supabase
      .from("network_contacts")
      .select("id, name, artist_id")
      .in("artist_id", [...new Set(parts.map((p) => p.artist_id))])
      .order("created_at"),
  ]);
  if (deals.error) console.error("loadDealPositions deals:", deals.error);
  const dealOf = new Map<string, string>();
  for (const d of deals.data ?? [])
    if (d.participation_id && !dealOf.has(d.participation_id))
      dealOf.set(d.participation_id, d.id);
  if (dealOf.size === 0) return out;
  const { data: terms } = await supabase
    .from("deal_terms")
    .select("deal_id, value")
    .in("deal_id", [...dealOf.values()])
    .eq("term_key", "songwriting_split");
  const valueOf = new Map(
    (terms ?? []).map((t) => [
      t.deal_id,
      parseTermValue("rights", t.value) as RightsValue | null,
    ]),
  );
  const contactOf = new Map<string, { id: string; name: string }>();
  for (const c of contacts.data ?? [])
    if (c.artist_id && !contactOf.has(c.artist_id))
      contactOf.set(c.artist_id, { id: c.id, name: c.name });

  for (const p of parts) {
    const dealId = dealOf.get(p.id);
    const value = dealId ? valueOf.get(dealId) : null;
    const masterId = p.project_titles.master_id;
    // An empty term (or the artist's share not given) imports nothing.
    if (!dealId || !value || value.creatorUnits === null || !masterId) continue;
    const contact = contactOf.get(p.artist_id) ?? null;
    const position: DealPosition = {
      dealId,
      name: contact?.name ?? p.artist?.name ?? "",
      artistName: p.artist?.name ?? null,
      contactId: contact?.id ?? null,
      role: value.role,
      creatorUnits: value.creatorUnits,
      publisher: value.publisher,
      publisherUnits: value.publisherUnits,
    };
    if (!position.name) continue;
    out.set(masterId, [...(out.get(masterId) ?? []), position]);
  }
  return out;
}

/** The contacts a deal names (the artist, their publisher): their hints and
 * addresses are read with the others. */
export const dealContactIds = (positions: Map<string, DealPosition[]>) =>
  [...positions.values()]
    .flat()
    .flatMap((p) => [
      ...(p.contactId ? [p.contactId] : []),
      ...(p.publisher.kind === "contact" ? [p.publisher.contactId] : []),
    ]);

const NO_ANSWER = { state: "none" as const, at: null, comment: null };

/**
 * The first proposal (creators only, from the credits) with the deal
 * positions: the artist's line takes the deal's role and share, « Issu du
 * deal » (a line of the same person credited on the title is that line, no
 * double); a role « À confirmer » keeps the credits' role, else « Paroles et
 * musique ». The publisher of the deal follows: PDS Éditions (the house) or
 * the publisher of the Réseau, representing the artist, with the editorial
 * share; none or to confirm, no line. The rest stays to give (never a share
 * from the code). The deal's status is never copied: the right holders
 * still confirm.
 */
export function withDealPositions(
  proposal: SplitLine[],
  positions: DealPosition[],
): SplitLine[] {
  if (positions.length === 0) return proposal;
  const creators = proposal.filter((l) => l.role !== "publisher");
  const publishers = proposal
    .filter((l) => l.role === "publisher")
    .map((l) => ({ ...l }));
  for (const deal of positions) {
    const at = creators.findIndex(
      (l) =>
        (deal.contactId !== null && l.contactId === deal.contactId) ||
        [deal.name, deal.artistName].some(
          (n) => n !== null && normalizeSearch(n) === normalizeSearch(l.name),
        ),
    );
    const known = at >= 0 ? creators[at]! : null;
    const role: CreatorRole =
      deal.role !== "to_confirm"
        ? deal.role
        : known && isCreatorRole(known.role)
          ? known.role
          : "author_composer";
    const line: SplitLine = {
      ...(known ?? {
        id: null,
        name: deal.name,
        creditId: null,
        represents: null,
        house: false,
        confirmation: NO_ANSWER,
      }),
      role,
      units: deal.creatorUnits,
      contactId: known?.contactId ?? deal.contactId,
      origin: "deal",
    };
    if (known) creators[at] = line;
    else creators.push(line);
    const position = (known ? at : creators.length - 1) + 1;

    const p = deal.publisher;
    if (p.kind !== "pds" && p.kind !== "contact") continue;
    const house = p.kind === "pds";
    const contactId = p.kind === "contact" ? p.contactId : null;
    const same = publishers.find((l) =>
      house ? l.house : l.contactId === contactId,
    );
    if (same) {
      same.represents = [...(same.represents ?? []), position];
      same.units += deal.publisherUnits ?? 0;
      continue;
    }
    publishers.push({
      id: null,
      name: house ? fr.legalSplits.editor.house : p.name,
      role: "publisher",
      units: deal.publisherUnits ?? 0,
      contactId,
      creditId: null,
      represents: [position],
      house,
      origin: "deal",
      confirmation: NO_ANSWER,
    });
  }
  return [...creators, ...publishers];
}
