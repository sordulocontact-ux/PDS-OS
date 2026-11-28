// The legal frame of the Cadrage (dimension 06): its parties and the contract
// each one needs (PROJ-BUG-03; retours d'Ibé « PDS MIC 3 », 02). Client-safe.
//
// Who may be a party is read by code from the project's records: the
// titles' credits, the team held by a contact or a name (never a member of
// the app), the intervenants the Juridique added. Three kinds:
// - an artist or a contributor (a guest, a beatmaker, an author, an
//   engineer credited, an intervenant of the Juridique): the nature of their
//   contract (licence, coproduction, participation / featuring, licence of
//   the instrumental, other) or « pas d'accord nécessaire », decided by a
//   person and kept by the Juridique (legal_agreement_decisions, one source:
//   lib/framing/legal-agreements.ts); PO proposes the nature the project's
//   rule or the person's roles give, never applied;
// - the main artist: the document status a person gives (existing, to
//   verify, to prepare, not needed); a collective's main artist is PDS
//   itself, no artist contract (automatic);
// - anyone else (a studio, a photographer of the team): their document
//   status and their relation with PDS (client, provider…), the only parties
//   that relation fits.
// Each one has a « Responsable du dossier », the project's owner unless
// someone else was named (framing_legal_parties.owner_person_id).

import type { FramingKnowledge, PartyContract } from "@/lib/framing/knowledge";
import { rolesContext } from "@/lib/framing/assess";
import {
  agreementOf,
  legalConfirmed,
  rulesOf,
  type PartyAgreement,
} from "@/lib/framing/legal-agreements";
import { teamBoard } from "@/lib/framing/team-board";
import { framingGuide } from "@/lib/i18n/fr/framing-guide";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import { masterPage } from "@/lib/i18n/fr/master-page";
import type { ContributorRole } from "@/lib/catalog/master/rules";
import {
  proposedNature,
  type AgreementNature,
} from "@/lib/legal/agreement-nature";
import type { FormRole } from "@/lib/legal/forms/definition";
import { normalizeSearch } from "@/lib/utils/search";

const fr = { framingGuide, framingIntel, legalForms, masterPage };

export const DOCUMENT_STATUSES = [
  "existing",
  "to_verify",
  "to_prepare",
  "not_needed",
  "not_applicable",
] as const;
export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];
// A party that is not an artist only (a studio, a provider of the team).
export const PARTY_RELATIONS = [
  "client",
  "provider",
  "partner",
  "supplier",
  "other",
] as const;
export type PartyRelation = (typeof PARTY_RELATIONS)[number];
// Said with a reason (« Non applicable » exige une justification, PROJ-UX-04).
export const REASONED_STATUSES: readonly DocumentStatus[] = [
  "not_needed",
  "not_applicable",
];

export type PartyDecision = FramingKnowledge["legalPartyDecisions"][number];

export type PartyKind = "artist" | "main" | "other";

/** Where a party stands, in one word of the grid. */
export type PartyState =
  | "automatic"
  | "to_choose"
  | "proposed"
  | "to_validate"
  | "validated"
  | "not_needed"
  | "to_qualify"
  | DocumentStatus;

export type LegalPartyLine = {
  key: string;
  name: string;
  contactId: string | null;
  roles: string[];
  // Where the party was found (credits, team, Juridique).
  origins: string[];
  kind: PartyKind;
  // A collective's main artist: PDS itself, no artist contract.
  automatic: boolean;
  // A guest artist (featuring) on the titles.
  featuring: boolean;
  // Composes (a beatmaker): the licence of the instrumental is theirs.
  beatmaker: boolean;
  // The titles they are credited on, in the project's order.
  titles: string[];
  // How the Juridique knows them (formPeople's keys): to write its decision.
  juridiqueKeys: string[];
  // What a person decided in the Cadrage (status, relation, responsible).
  decision: PartyDecision | null;
  // An artist's contract, as the Juridique holds it.
  agreement: PartyAgreement;
  // The nature PO proposes while none is decided (the project's rule, else
  // the person's roles), never applied; and whether the rule gave it.
  proposed: AgreementNature | null;
  fromRule: boolean;
  // Contracts of Contrats this contact is party to.
  contracts: PartyContract[];
  // Pointed at by code, never applied: a signed contract → « Existant »,
  // another contract → « À vérifier ».
  suggestion: {
    status: "existing" | "to_verify";
    contract: PartyContract;
  } | null;
  // « Responsable du dossier »: the one named, else the project's owner.
  ownerId: string | null;
  // The nature (or the status), the responsible: explicit. The Cadrage's
  // legal frame is complete only when every party is.
  settled: boolean;
  state: PartyState;
};

export type LegalPartyBoard = {
  lines: LegalPartyLine[];
  undecided: number;
  // Roles the Cadrage needs that nobody holds: no party yet.
  unassignedRoles: string[];
};

export const partyKeyOf = (name: string) => normalizeSearch(name.trim());

const CONTRIBUTOR_ROLES = Object.keys(
  masterPage.credits.roles,
) as ContributorRole[];
const isContributorRole = (role: string): role is ContributorRole =>
  (CONTRIBUTOR_ROLES as string[]).includes(role);
const FORM_ROLES = Object.keys(legalForms.roles) as FormRole[];
const isFormRole = (role: string): role is FormRole =>
  (FORM_ROLES as string[]).includes(role);

function stateOf(
  line: Omit<LegalPartyLine, "state" | "settled">,
  confirmed: boolean,
): PartyState {
  if (line.automatic) return "automatic";
  if (line.kind !== "artist")
    return (line.decision?.document_status as DocumentStatus) ?? "to_qualify";
  switch (line.agreement.kind) {
    case "agreement":
      return confirmed || line.agreement.generated
        ? "validated"
        : "to_validate";
    case "not_needed":
      return "not_needed";
    default:
      return line.proposed ? "proposed" : "to_choose";
  }
}

export function legalPartyBoard(k: FramingKnowledge): LegalPartyBoard {
  const r = fr.framingIntel.records;
  const s = fr.framingIntel.sources;
  const lower = (label: string) => label.toLowerCase();
  const creditRole = (role: string) =>
    role === "performer"
      ? r.performer
      : role === "featuring"
        ? r.featuring
        : lower(
            (fr.masterPage.credits.roles as Record<string, string>)[role] ??
              role,
          );
  const teamRoles = fr.framingGuide.team.roles as Record<string, string>;
  const titleOf = new Map(k.titles.map((t) => [t.id, t.title]));
  const order = new Map(k.titles.map((t, i) => [t.id, i]));

  const parties = new Map<
    string,
    {
      name: string;
      contactId: string | null;
      roles: Set<string>;
      origins: Set<string>;
      raw: Set<string>;
      formRoles: Set<FormRole>;
      artistIds: Set<string>;
      masters: Set<string>;
      legal: boolean;
    }
  >();
  const add = (
    name: string,
    role: string | null,
    contactId: string | null,
    origin: string,
    extra: {
      raw?: string;
      formRole?: string;
      artistId?: string | null;
      masterId?: string;
      legal?: boolean;
    } = {},
  ) => {
    const key = partyKeyOf(name);
    if (!key) return;
    const party = parties.get(key) ?? {
      name: name.trim(),
      contactId: null,
      roles: new Set<string>(),
      origins: new Set<string>(),
      raw: new Set<string>(),
      formRoles: new Set<FormRole>(),
      artistIds: new Set<string>(),
      masters: new Set<string>(),
      legal: false,
    };
    party.contactId ??= contactId;
    if (role?.trim()) party.roles.add(role.trim());
    party.origins.add(origin);
    if (extra.raw) party.raw.add(extra.raw);
    if (extra.formRole && isFormRole(extra.formRole))
      party.formRoles.add(extra.formRole);
    if (extra.artistId) party.artistIds.add(extra.artistId);
    if (extra.masterId) party.masters.add(extra.masterId);
    if (extra.legal) party.legal = true;
    parties.set(key, party);
  };
  for (const c of k.credits)
    add(c.name, creditRole(c.role), c.contactId, s.credits, {
      raw: c.role,
      artistId: c.artistId,
      masterId: c.masterId,
    });
  for (const m of k.framing.team) {
    if (m.person_id || m.review_status !== "confirmed") continue;
    const role = m.role_key ? teamRoles[m.role_key] : m.role;
    add(m.display_name, role ? lower(role) : null, m.contact_id, s.team);
  }
  for (const c of k.legalContacts)
    add(
      c.name,
      lower((fr.legalForms.roles as Record<string, string>)[c.role] ?? c.role),
      c.contactId,
      s.legal,
      { formRole: c.role, legal: true },
    );

  // A view kept from before 28/11 (project_view_cache) has none.
  const stored = k.agreements ?? [];
  const rules = rulesOf(stored);
  const confirmed = legalConfirmed(stored);
  const projectOwner = k.project.ownerPersonId;

  const lines = [...parties.entries()].map(([key, p]): LegalPartyLine => {
    const contracts = p.contactId
      ? k.partyContracts.filter((c) => c.contactId === p.contactId)
      : [];
    const signed = contracts.find((c) => c.status === "signed");
    const other = contracts.find(
      (c) => c.status !== "signed" && c.status !== "terminated",
    );
    const raw = [...p.raw];
    const creditRoles = raw.filter(isContributorRole);
    const featuring = raw.includes("featuring");
    const kind: PartyKind =
      creditRoles.length > 0 || featuring || p.legal
        ? "artist"
        : raw.includes("performer")
          ? "main"
          : "other";
    const beatmaker =
      creditRoles.includes("composer") || p.formRoles.has("composer");
    const automatic = kind === "main" && k.project.collective;
    const agreement =
      kind === "artist"
        ? agreementOf(stored, {
            keys: [
              key,
              ...(p.contactId ? [`contact:${p.contactId}`] : []),
              ...[...p.artistIds].map((id) => `artist:${id}`),
            ],
            contactId: p.contactId,
          })
        : ({ kind: "undecided" } as const);
    const rule = featuring ? rules.artist : beatmaker ? rules.beatmaker : null;
    const proposed =
      kind !== "artist" || agreement.kind === "agreement"
        ? null
        : (rule ??
          proposedNature({
            creditRoles,
            formRoles: [...p.formRoles],
            featuring,
          }));
    const decision = k.legalPartyDecisions.find((d) => d.party_key === key);
    const base = {
      key,
      name: p.name,
      contactId: p.contactId,
      roles: [...p.roles],
      origins: [...p.origins],
      kind,
      automatic,
      featuring,
      beatmaker,
      titles: [...p.masters]
        .sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0))
        .flatMap((id) => (titleOf.has(id) ? [titleOf.get(id)!] : [])),
      juridiqueKeys: [
        key,
        ...(p.contactId ? [`contact:${p.contactId}`] : []),
        ...[...p.artistIds].map((id) => `artist:${id}`),
      ],
      decision: decision ?? null,
      agreement,
      proposed,
      fromRule: proposed !== null && proposed === rule,
      contracts,
      suggestion: signed
        ? { status: "existing" as const, contract: signed }
        : other
          ? { status: "to_verify" as const, contract: other }
          : null,
      ownerId: decision?.owner_person_id ?? projectOwner,
    };
    const explicit = automatic
      ? true
      : kind === "artist"
        ? agreement.kind === "agreement" || agreement.kind === "not_needed"
        : decision !== undefined;
    return {
      ...base,
      settled: explicit && (automatic || base.ownerId !== null),
      state: stateOf(base, confirmed),
    };
  });

  const { roles } = teamBoard(k.framing.team, k.framing.needs, rolesContext(k));
  return {
    lines,
    undecided: lines.filter((l) => !l.settled).length,
    unassignedRoles: roles
      .filter((card) => !card.member && !card.holder)
      .map((card) => teamRoles[card.role] ?? card.role),
  };
}
