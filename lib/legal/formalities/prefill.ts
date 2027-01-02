// What PDS OS already knows for each field of the bulletin, with where it
// comes from (ticket Juridique 06, « PO préremplit les champs sourcés et
// liste les valeurs manquantes »). Never an ISWC that is not on the title,
// never a draft's duration. The first exploitation is proposed from the
// planned release (recette Juridique V1, JUR-02), « Proposé » until a person
// confirms it. The participants are the
// title's main artists (never made authors: their role is confirmed by a
// person, retour d'Ibé du 02/11/2026) and its credited creators, one per
// person with all their roles. Their shares within each category start from
// the title's confirmed split (UX test of 09/10/2026, decided with Sacha on
// 10/10), matched by contact, never by name, and shown « à vérifier ». A signed
// publishing contract of the project ticks « copie jointe » (also done in
// SQL when the contract is signed later: contracts_tick_formalities). Pure.

import { countryName } from "@/lib/catalog/countries";
import type { ContributorRole } from "@/lib/catalog/master/rules";
import {
  QUALITY_OF_ROLE,
  creatorIdentity,
  type Creator,
  type Publisher,
  type Quality,
} from "@/lib/legal/formalities/definition";
import { onePerPerson } from "@/lib/legal/formalities/merge-participants";
import {
  CATEGORIES,
  membersOf,
  withSoleShares,
} from "@/lib/legal/formalities/participants";
import { allocate } from "@/lib/legal/formalities/sharing-rule";
import { FULL, shareOf, unitsOf } from "@/lib/legal/splits/shares";

export type Prefill = Record<
  string,
  { value: unknown; source: string } | undefined
>;

// A line of the title's confirmed split: exact share, « 33.3334 ».
export type SplitShare = {
  contactId: string | null;
  // As written in the split (« PDS Éditions » for the house's line).
  name: string;
  // Its place in the split, and for a publisher the places it represents.
  position: number;
  represents: number[];
  role: string;
  share: string;
  // PDS Éditions' line (JUR-01): the team, no contact.
  house?: boolean;
  // The contact's fiche, for a creator the split names and no credit does.
  details?: Record<string, string>;
};

// The qualities a line of the split gives its holder on the bulletin.
export const QUALITIES_OF_SPLIT_ROLE: Partial<Record<string, Quality[]>> = {
  author: ["author"],
  composer: ["composer"],
  author_composer: ["author", "composer"],
  arranger: ["arranger"],
  adapter: ["adapter"],
};

export type PrefillContext = {
  title: string;
  durationSeconds: number | null;
  audioState: string | null;
  iswc: string | null;
  performers: string[];
  // The title's main artists, with their Réseau contact when they have one.
  mainArtists: Array<{
    // Their artist of the Catalogue.
    artistId: string | null;
    name: string;
    contactId: string | null;
    details: Record<string, string>;
  }>;
  credits: Array<{
    name: string;
    role: ContributorRole;
    contactId: string | null;
    details: Record<string, string>;
  }>;
  // The publishers of the title's confirmed split, else of its publishing
  // split (their name, never their share), with their contact and fiche
  // when linked.
  publishers: Array<{
    name: string;
    contactId: string | null;
    details: Record<string, string>;
  }>;
  // The project's signed publishing contract, by its title, if there is one.
  signedPublishingContract: string | null;
  // The title's confirmed split, if there is one.
  splitShares: SplitShare[] | null;
  // The project's planned release day, « 2026-12-05 ».
  releaseDate: string | null;
  // The title's version (« Version acoustique »): its subtitle.
  variantLabel: string | null;
  // The project's distribution parameters (Distribution › Paramètres).
  distribution: { mode: string; territories: string[] } | null;
};

// The share of a person in the confirmed split: the line of their contact
// with this role, else their author-composer line. Never by name, and never
// the share of another role.
export function splitShareOf(
  shares: SplitShare[] | null,
  contactId: string | null,
  role: string,
): string {
  if (!shares || !contactId) return "";
  const own = shares.filter((s) => s.contactId === contactId);
  const line =
    own.find((s) => s.role === role) ??
    (role === "author" || role === "composer"
      ? own.find((s) => s.role === "author_composer")
      : undefined);
  return line?.share ?? "";
}

const minutes = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// Whom a publisher of the confirmed split publishes, as positions on the
// bulletin (1 to n, « Éditeur de », JUR-22): its split lines matched to the
// participants by contact, never by name.
function representedBy(
  shares: SplitShare[] | null,
  line: SplitShare | null,
  participants: Creator[],
): number[] {
  if (!shares || !line) return [];
  return line.represents.flatMap((position) => {
    const creator = shares.find((s) => s.position === position);
    const i = creator?.contactId
      ? participants.findIndex((c) => c.contact_id === creator.contactId)
      : -1;
    return i >= 0 ? [i + 1] : [];
  });
}

// Each category shared as the confirmed split weighs the members it knows;
// a member it does not name keeps no share, to be set in the Répartition.
function sharesFromSplit(
  creators: Creator[],
  publishers: Publisher[],
  weightOf: (member: {
    creator?: number;
    role?: Quality;
    publisher?: number;
  }) => number,
): boolean {
  const members = membersOf(creators, publishers);
  let any = false;
  for (const category of CATEGORIES) {
    const list = members[category];
    const known = list.filter((m) => weightOf(m) > 0);
    if (known.length === 0) continue;
    allocate(FULL, known.map(weightOf)).forEach((u, k) => {
      const share = shareOf(u).replace(/\.?0+$/, "");
      const m = known[k];
      if (m.publisher !== undefined) publishers[m.publisher].share = share;
      else creators[m.creator!].shares[m.role!] = share;
    });
    any = true;
  }
  return any;
}

export function prefillSacem725(ctx: PrefillContext): Prefill {
  const byKey = new Map<string, Creator>();
  for (const a of ctx.mainArtists) {
    const key = a.contactId ?? a.name;
    if (byKey.has(key)) continue;
    byKey.set(key, {
      ...creatorIdentity(a.name, a.details),
      roles: [],
      shares: {},
      signs: true,
      main_artist: true,
      ...(a.artistId ? { artist_id: a.artistId } : {}),
      ...(a.contactId ? { contact_id: a.contactId } : {}),
    });
  }
  for (const c of ctx.credits) {
    const quality = QUALITY_OF_ROLE[c.role];
    if (!quality) continue;
    const key = c.contactId ?? c.name;
    const known = byKey.get(key);
    if (known) {
      if (!known.roles.includes(quality)) known.roles.push(quality);
      continue;
    }
    byKey.set(key, {
      ...creatorIdentity(c.name, c.details),
      roles: [quality],
      shares: {},
      signs: true,
      ...(c.contactId ? { contact_id: c.contactId } : {}),
    });
  }
  // The confirmed split says who wrote and composed too: its roles are
  // added to the person, and someone it alone names takes part.
  const sameName = (c: Creator, name: string) =>
    [c.pseudonym, `${c.first_name} ${c.last_name}`.trim()].includes(name);
  for (const line of ctx.splitShares ?? []) {
    const qualities = QUALITIES_OF_SPLIT_ROLE[line.role];
    if (!qualities || line.house) continue;
    let person = line.contactId
      ? byKey.get(line.contactId)
      : [...byKey.values()].find((c) => sameName(c, line.name));
    if (!person) {
      person = {
        ...creatorIdentity(line.name, line.details ?? {}),
        roles: [],
        shares: {},
        signs: true,
        ...(line.contactId ? { contact_id: line.contactId } : {}),
      };
      byKey.set(line.contactId ?? line.name, person);
    }
    for (const quality of qualities)
      if (!person.roles.includes(quality)) person.roles.push(quality);
  }
  const participants = onePerPerson([...byKey.values()]);
  const named = new Set<string>();
  // PDS Éditions: the publisher without a Réseau contact when the confirmed
  // split has the house's line — signed by the direction in PDS OS (JUR-03).
  const houseLine = ctx.splitShares?.find((s) => s.house) ?? null;
  let houseNamed = false;
  const publishers: Publisher[] = ctx.publishers.flatMap((p) => {
    const key = p.contactId ?? p.name;
    if (named.has(key)) return [];
    named.add(key);
    const house = !p.contactId && houseLine !== null && !houseNamed;
    houseNamed ||= house;
    const represents = representedBy(
      ctx.splitShares,
      house
        ? houseLine
        : (ctx.splitShares?.find(
            (s) => s.role === "publisher" && s.contactId === p.contactId,
          ) ?? null),
      participants,
    );
    return [
      {
        name: p.name,
        ipi: p.details.ipi_coad || "",
        share: "",
        ...(p.contactId ? { contact_id: p.contactId } : {}),
        ...(house ? { house: true } : {}),
        ...(represents.length > 0 ? { represents } : {}),
      },
    ];
  });
  const listed = publishers.slice(0, 3);
  const fromSplit = sharesFromSplit(participants, listed, (m) =>
    m.publisher !== undefined
      ? (unitsOf(
          listed[m.publisher].house
            ? (houseLine?.share ?? "")
            : splitShareOf(
                ctx.splitShares,
                listed[m.publisher].contact_id ?? null,
                "publisher",
              ),
        ) ?? 0)
      : (unitsOf(
          splitShareOf(
            ctx.splitShares,
            participants[m.creator!].contact_id ?? null,
            m.role!,
          ),
        ) ?? 0),
  );
  const people = withSoleShares(participants, listed);
  // Alone in a category but absent from the confirmed split: still to fix.
  if (ctx.splitShares)
    people.creators.forEach((c) => {
      for (const role of c.roles)
        if (!splitShareOf(ctx.splitShares, c.contact_id ?? null, role)) {
          const named = ctx.splitShares!.some(
            (s) => !s.contactId && sameName(c, s.name),
          );
          if (!named) delete c.shares[role];
        }
    });
  return {
    title: { value: ctx.title, source: "Fiche du titre" },
    duration:
      ctx.durationSeconds && ctx.audioState === "final_master"
        ? { value: minutes(ctx.durationSeconds), source: "Master final" }
        : undefined,
    iswc: ctx.iswc ? { value: ctx.iswc, source: "Fiche du titre" } : undefined,
    // Everything known elsewhere is proposed (Sacha, 09/11/2026: « tout ce
    // qui peut être rempli automatiquement le soit »), still to confirm.
    subtitle: ctx.variantLabel
      ? { value: ctx.variantLabel, source: "Version du titre" }
      : undefined,
    territories: ctx.distribution
      ? {
          value: territoriesOf(ctx.distribution),
          source: "Paramètres de distribution",
        }
      : undefined,
    first_exploitation_place: ctx.distribution
      ? { value: DIGITAL_PLACE, source: "Distribution" }
      : undefined,
    first_exploitation: ctx.releaseDate
      ? { value: ctx.releaseDate, source: "Date de sortie prévue" }
      : undefined,
    performers:
      ctx.performers.length > 0
        ? { value: ctx.performers.join(", "), source: "Artistes du titre" }
        : undefined,
    creators:
      people.creators.length > 0
        ? {
            value: people.creators,
            source: "Artistes, crédits et fiches de renseignements",
          }
        : undefined,
    // Not a field of the bulletin: says the shares came from the split.
    phono_from_split:
      ctx.splitShares && fromSplit
        ? { value: true, source: "Répartition confirmée" }
        : undefined,
    publishers:
      people.publishers.length > 0
        ? { value: people.publishers, source: "Répartition de l'édition" }
        : undefined,
    publishing_contract: ctx.signedPublishingContract
      ? {
          value: { provided: true, rubric_g: "" },
          // Same words as the SQL trigger.
          source: `Contrat signé : ${ctx.signedPublishingContract}`.slice(
            0,
            200,
          ),
        }
      : undefined,
  };
}

// The first exploitation of a release distributed by PDS: the digital
// platforms, through The Orchard (Distribution, dépôt manuel).
const DIGITAL_PLACE =
  "Plateformes numériques (streaming et téléchargement), distribution The Orchard";

/** « Monde », the countries only, or the world but some, in words. */
function territoriesOf(d: { mode: string; territories: string[] }): string {
  if (d.mode === "world" || d.territories.length === 0) return "Monde";
  const names = d.territories.map((c) => countryName(c) ?? c).join(", ");
  return d.mode === "exclude" ? `Monde, sauf ${names}` : names;
}
