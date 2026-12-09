// « Questions sur les sons » of a collective (proto « juridique-par-son »,
// 03/12/2026): a form, no AI by default. One card per son with the people
// already known (its main artist, its guests, its credits in the Catalogue,
// the engineers the Cadrage or a session names), each a line of text at
// rest (« PDS · Composition, Paroles »); then « Œuvre reprise », « Éditeur »
// (and the existing agreements when the Cadrage did not settle them) by Oui
// / Non, once for every son. The roles kept are the title's credits
// (master_contributors): they feed the contracts, the split and the SACEM.
// Pure and client-safe: the form and the server action check alike.

import {
  CONTRIBUTOR_ROLES,
  type ContributorRole,
} from "@/lib/catalog/master/rules";
import { CONTRACT_TYPES, type ContractType } from "@/lib/contracts/types";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import {
  THIRD_PARTY_ELEMENTS,
  type ThirdPartyElement,
} from "@/lib/legal/intake/types";

const fr = { legalCollective };

/** Who a line is: the main artist (no « Retirer »), a guest (read only, their
 * featuring comes from the creation), a credit of the Catalogue, someone the
 * Cadrage, a session or PO names (not credited yet), someone added here. */
export type SonPersonKind = "main" | "guest" | "credit" | "known" | "added";

export type SonPerson = {
  // Stable within its son (« main », « guest:<artist> », « credit:<group> »).
  key: string;
  kind: SonPersonKind;
  name: string;
  contactId: string | null;
  roles: ContributorRole[];
  // Their rows of master_contributors on this son (one per role).
  itemIds: string[];
  // Removed from the son (« Retirer de ce son »), kept until saved.
  removed?: boolean;
  // The words PO read them in (« Dicter ou coller »).
  quote?: string | null;
  // A project of its own's main artist (kind « main »): their artist page
  // and their Réseau contact, for their agreement at the Confirmation.
  artistId?: string | null;
};

/** How the Dossier names what it is about (lib/i18n/fr/legal-collective.ts,
 * `nouns`): a collective's sons, a project of its own's titles, or its one
 * title. */
export type DossierNoun = "son" | "titles" | "title";

export const dossierNoun = (collective: boolean, count: number): DossierNoun =>
  collective ? "son" : count > 1 ? "titles" : "title";

export type SonCard = {
  masterId: string;
  titleId: string;
  label: string;
  people: SonPerson[];
};

export type YesNoAnswer = "yes" | "no" | null;

export type SonsAnswers = {
  reprise: {
    answer: YesNoAnswer;
    masterId: string | null;
    element: ThirdPartyElement;
    work: string;
    author: string;
  };
  publisher: { answer: YesNoAnswer; name: string };
  agreements: { answer: YesNoAnswer; party: string; type: ContractType | null };
};

export type SonsForm = {
  // « son », « titles » or « title »: the words of the form.
  noun: DossierNoun;
  sons: SonCard[];
  // The Oui / Non asked (what the Cadrage or the data already settled is
  // neither asked nor shown)…
  ask: { reprise: boolean; publisher: boolean; agreements: boolean };
  // …and the sons (masters) each one is asked of (the agreements: the
  // project, null).
  asked: {
    third_party: string[];
    publisher: string[];
    agreements: Array<string | null>;
  };
  // The sons whose answer already names a borrowing: kept as they are
  // while the answer stays « Oui » (the form edits one borrowing; a second
  // one, answered by the former Cadrage juridique, is never lost).
  borrowed: string[];
  // Each son's publisher already answered, by master: one named otherwise
  // than the publisher the form edits is kept as it is, likewise.
  publishers: Record<string, string>;
  answers: SonsAnswers;
  // What the Cadrage said on a question still open, in its words (the
  // former Cadrage juridique offered it as the answer): shown under its
  // line, never turned into an answer by the code.
  cadrage: {
    reprise: string | null;
    publisher: string | null;
    agreements: string | null;
  };
  // The project's owner, before the dossier is confirmed.
  editable: boolean;
  // Already answered once: « Enregistrer » rather than « Passer à la
  // confirmation ».
  answered: boolean;
};

export const EMPTY_ANSWERS: SonsAnswers = {
  reprise: {
    answer: null,
    masterId: null,
    element: "sample",
    work: "",
    author: "",
  },
  publisher: { answer: null, name: "" },
  agreements: { answer: null, party: "", type: null },
};

/** The roles one ticks on a line: every credit role but the co-production,
 * offered only to whom already holds it. */
export const roleChoices = (held: readonly ContributorRole[]) =>
  CONTRIBUTOR_ROLES.filter((r) => r !== "co_producer" || held.includes(r));

/** A line at rest: its roles in words, or « Featuring » for a guest. */
export function rolesText(person: SonPerson): string {
  const t = fr.legalCollective.people;
  const roles = person.roles.map((r) => t.roles[r]);
  if (person.kind === "guest") return [t.featuring, ...roles].join(", ");
  if (roles.length > 0) return roles.join(", ");
  return person.kind === "main" ? t.mainArtist : t.toChoose;
}

/** A line needs a role, except the main artist (who may only perform) and a
 * guest (their featuring is their role). */
export const needsRole = (person: SonPerson) =>
  !person.removed &&
  person.kind !== "main" &&
  person.kind !== "guest" &&
  person.roles.length === 0;

export const roleErrorKey = (masterId: string, key: string) =>
  `role:${masterId}:${key}`;

/** What is missing, by field: a line without role, a Oui / Non without
 * answer, the detail a « Oui » asks. Said at the first try, never before. */
export function sonsErrors(
  sons: SonCard[],
  ask: SonsForm["ask"],
  a: SonsAnswers,
): Record<string, string> {
  const t = fr.legalCollective.errors;
  const errors: Record<string, string> = {};
  for (const son of sons)
    for (const person of son.people) {
      if (!person.removed && !person.name.trim())
        errors[roleErrorKey(son.masterId, person.key)] = t.person;
      else if (needsRole(person))
        errors[roleErrorKey(son.masterId, person.key)] = t.role;
    }
  if (ask.reprise) {
    if (!a.reprise.answer) errors.reprise = t.answer;
    else if (a.reprise.answer === "yes") {
      if (!a.reprise.masterId) errors["reprise.son"] = t.field;
      if (!a.reprise.work.trim()) errors["reprise.work"] = t.field;
    }
  }
  if (ask.publisher) {
    if (!a.publisher.answer) errors.publisher = t.answer;
    else if (a.publisher.answer === "yes" && !a.publisher.name.trim())
      errors["publisher.name"] = t.field;
  }
  if (ask.agreements) {
    if (!a.agreements.answer) errors.agreements = t.answer;
    else if (a.agreements.answer === "yes") {
      if (!a.agreements.party.trim()) errors["agreements.party"] = t.field;
      if (!a.agreements.type) errors["agreements.type"] = t.field;
    }
  }
  return errors;
}

export const isElement = (v: unknown): v is ThirdPartyElement =>
  typeof v === "string" &&
  (THIRD_PARTY_ELEMENTS as readonly string[]).includes(v);

export const isContractType = (v: unknown): v is ContractType =>
  typeof v === "string" && (CONTRACT_TYPES as readonly string[]).includes(v);
