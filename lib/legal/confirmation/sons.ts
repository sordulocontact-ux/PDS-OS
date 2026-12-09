// The Confirmation of the Dossier (proto « juridique-par-son », 03/12/2026;
// a project of its own too since 04/12/2026): it decides every contract,
// once. One card per son, one line
// per person in words (« Aya Nour, featuring · Participation »); only the
// exceptions are chosen, in an empty slot « À choisir » (an ingé son); a
// collective's main artist is never repeated (said once in the rules: no
// agreement, the label's artist), a project of its own's has a card like
// anyone else (a real contract); then the project's rules. It replaces
// « Contrats du titre »: the decisions are the people's own
// (legal_agreement_decisions), the titles' needs are confirmed as proposed.
// Pure and client-safe: the page and the server action read it alike.

import {
  AGREEMENT_NATURES,
  type AgreementNature,
} from "@/lib/legal/agreement-nature";
import { isToDecide } from "@/lib/legal/contracts/decision-view";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { isMainArtist, type MainArtist } from "@/lib/legal/main-artist";
import type { ProjectRules } from "@/lib/legal/sacem-titles";
import { ruleNatureOf } from "@/lib/legal/title-synthesis";
import { normalizeSearch } from "@/lib/utils/search";

const fr = { legalCollective, legalContracts };
const t = fr.legalCollective.confirmation;

/** What a person's line says on the right: decided (or settled by the
 * project's rule, applied at the confirmation), or a slot to choose. */
export type SonLineState =
  // note: why no agreement is needed, said under it.
  | { kind: "decided"; text: string; note?: string | null }
  | { kind: "rule"; nature: AgreementNature; text: string }
  | { kind: "choose" }
  // A project of its own's main artist not in the Réseau yet: added there
  // first (their contract needs their fiche), from their card.
  | { kind: "network"; artistId: string };

export type SonLine = {
  personKey: string;
  name: string;
  // Their roles on the son, as their card says them (« Featuring »,
  // « Mixage, Mastering »).
  role: string;
  state: SonLineState;
  // A project of its own's main artist with no agreement row yet: their
  // Réseau contact, added to the legal file (performer) at the
  // confirmation, then decided like anyone else.
  addContact?: string;
};

export type SonDecisionCard = {
  // null: the project's people on no son.
  masterId: string | null;
  label: string;
  // The son's cover in the Catalogue and its guests (« feat. … »), shown in
  // its head (proto « Cartes », 04/12/2026).
  coverUrl: string | null;
  guests: string | null;
  lines: SonLine[];
};

/** What a person chose in a slot. */
export type SlotChoice =
  | { decision: "agreement"; nature: AgreementNature }
  | { decision: "not_needed"; reason: string };

export const SLOT_NO_AGREEMENT = "not_needed";
export const SLOT_OPTIONS = [...AGREEMENT_NATURES, SLOT_NO_AGREEMENT] as const;

/** The project's rules a collective confirms with (proto: « Invité en
 * featuring · Participation »): a guest's default is the participation
 * until the project says otherwise; the SACEM, declared by the publisher
 * when the sons have one. */
export function collectiveRules(
  rules: ProjectRules,
  publisher: boolean,
): ProjectRules {
  return {
    sacemManagedOutside: rules.sacemManagedOutside ?? publisher,
    artistNature: rules.artistNature ?? "participation",
    beatmakerNature: rules.beatmakerNature,
  };
}

function stateOf(row: AgreementRow, rules: ProjectRules): SonLineState {
  if (row.contract) return { kind: "decided", text: t.contract };
  if (row.decision.kind === "not_needed")
    return {
      kind: "decided",
      text: t.noAgreement,
      note: row.decision.reason || null,
    };
  if (row.decision.kind === "agreement")
    return { kind: "decided", text: t.natures[row.decision.nature] };
  const rule = ruleNatureOf(rules, row);
  return rule
    ? { kind: "rule", nature: rule, text: t.natures[rule] }
    : { kind: "choose" };
}

/**
 * The cards of the Confirmation: each son with whom it binds (the
 * agreements' people its master credits or invites, the main artist left
 * out), in the sons' order; then whoever is still to decide on no son,
 * under « Projet ». `people`: by master, each person's name and role in
 * words, as « Questions sur les sons » keeps them.
 */
export function sonDecisionCards(input: {
  sons: Array<{
    masterId: string;
    label: string;
    coverUrl?: string | null;
    guests?: string | null;
    // Whom the son binds (TitleSynthesis.contracts: the agreements'
    // people its master credits or invites), and their roles in words.
    contracts: Array<{ personKey: string; roles: string }>;
    // Its people as « Questions sur les sons » says them.
    people: Array<{
      name: string;
      role: string;
      // A collective's main artist: said in the rules, never a card.
      main?: boolean;
      guest?: boolean;
      // A project of its own's main artist (Sacha, 04/12/2026): a card
      // like anyone else, even before any credit makes them a party.
      lead?: { artistId: string | null; contactId: string | null };
    }>;
  }>;
  rows: AgreementRow[];
  rules: ProjectRules;
  main: MainArtist | null;
}): SonDecisionCard[] {
  const { rows, rules, main } = input;
  const mainRow = (row: AgreementRow) =>
    isMainArtist(main, { name: row.name }) ||
    (main !== null && normalizeSearch(main.name) === row.key);
  const placed = new Set<string>();
  const cards: SonDecisionCard[] = input.sons.map((son) => {
    const own = son.contracts.flatMap((c) => {
      const row = rows.find((r) => r.key === c.personKey);
      return row && !row.onlyAbandoned && !mainRow(row)
        ? [{ row, roles: c.roles }]
        : [];
    });
    const same = (name: string, row: AgreementRow) =>
      normalizeSearch(name) === normalizeSearch(row.name) ||
      normalizeSearch(name) === row.key;
    const lines: SonLine[] = [];
    const seen = new Set<string>();
    // In the order of « Questions sur les sons »: the guests, then the
    // credits; the main artist is said in the rules.
    for (const person of son.people) {
      if (person.main) continue;
      const row =
        own.find((o) => same(person.name, o.row))?.row ??
        rows.find((r) => !r.onlyAbandoned && same(person.name, r));
      if (row && !mainRow(row)) {
        if (seen.has(row.key)) continue;
        seen.add(row.key);
        lines.push({
          personKey: row.key,
          name: row.name,
          role: person.role,
          state: stateOf(row, rules),
        });
      } else if (person.guest) {
        // A guest without an agreement to decide yet (their participation
        // proposed): the project's rule says it.
        const nature = rules.artistNature ?? "participation";
        lines.push({
          personKey: `guest:${normalizeSearch(person.name)}`,
          name: person.name,
          role: person.role,
          state: { kind: "rule", nature, text: t.natures[nature] },
        });
      } else if (person.lead) {
        const lead = leadLine(person.name, person.role, person.lead);
        if (lead && !seen.has(lead.personKey)) {
          seen.add(lead.personKey);
          lines.push(lead);
        }
      }
    }
    for (const { row, roles } of own)
      if (!seen.has(row.key)) {
        seen.add(row.key);
        lines.push({
          personKey: row.key,
          name: row.name,
          role: roles,
          state: stateOf(row, rules),
        });
      }
    for (const key of seen) placed.add(key);
    return {
      masterId: son.masterId,
      label: son.label,
      coverUrl: son.coverUrl ?? null,
      guests: son.guests ?? null,
      lines,
    };
  });
  const rest = rows.filter(
    (r) =>
      !placed.has(r.key) && !mainRow(r) && isToDecide(r) && !r.onlyAbandoned,
  );
  return rest.length === 0
    ? cards
    : [
        ...cards,
        {
          masterId: null,
          label: t.project,
          coverUrl: null,
          guests: null,
          lines: rest.map((row) => ({
            personKey: row.key,
            name: row.name,
            role: "",
            state: stateOf(row, rules),
          })),
        },
      ];
}

/** A project of its own's main artist with no agreement row yet: chosen
 * like anyone else once in the Réseau (their contact added to the legal
 * file at the confirmation), else to add there first. */
function leadLine(
  name: string,
  role: string,
  lead: { artistId: string | null; contactId: string | null },
): SonLine | null {
  if (lead.contactId)
    return {
      personKey: `contact:${lead.contactId}`,
      name,
      role,
      state: { kind: "choose" },
      addContact: lead.contactId,
    };
  return lead.artistId
    ? {
        personKey: `artist:${lead.artistId}`,
        name,
        role,
        state: { kind: "network", artistId: lead.artistId },
      }
    : null;
}
