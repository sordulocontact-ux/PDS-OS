// The legal frame's parties in words (retours d'Ibé « PDS MIC 3 », 02): what
// each one is to the project, the document PDS proposes for the nature (code,
// never the model), its state; one line for the Brief. Client-safe, pure.

import {
  REASONED_STATUSES,
  type DocumentStatus,
  type LegalPartyLine,
  type PartyState,
} from "@/lib/framing/legal-parties";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import {
  AGREEMENT_NATURES,
  type AgreementNature,
} from "@/lib/legal/agreement-nature";

const fr = { framingIntel };

/** The natures offered for a party: the licence of the instrumental only to
 * whoever composes it (a beatmaker), first then. */
export function naturesFor(
  line: Pick<LegalPartyLine, "beatmaker">,
): AgreementNature[] {
  const others = AGREEMENT_NATURES.filter((n) => n !== "instrumental_licence");
  return line.beatmaker ? ["instrumental_licence", ...others] : others;
}

/** The nature decided, else the one proposed. */
export const natureOf = (line: LegalPartyLine): AgreementNature | null =>
  line.agreement.kind === "agreement" ? line.agreement.nature : line.proposed;

/** What the party is to the project, in a few words. */
export function partySituation(line: LegalPartyLine): string {
  const t = fr.framingIntel.parties.situations;
  if (line.kind === "main") return t.main;
  if (line.featuring) return t.featuring;
  if (line.beatmaker) return t.beatmaker;
  const roles = line.roles.join(", ");
  return roles ? roles.charAt(0).toUpperCase() + roles.slice(1) : t.other;
}

/** The document PDS proposes for a party (code, never the model). */
export function partyDocument(line: LegalPartyLine): string {
  const t = fr.framingIntel.parties;
  if (line.automatic) return t.documents.noArtistContract;
  if (line.kind === "artist") {
    if (line.agreement.kind === "not_needed") return t.documents.none;
    const nature = natureOf(line);
    return nature ? t.documents.natures[nature].title : t.documents.toChoose;
  }
  const d = line.decision;
  const contract = d?.contract_id
    ? line.contracts.find((c) => c.id === d.contract_id)
    : null;
  if (contract) return contract.title;
  if (d && REASONED_STATUSES.includes(d.document_status as DocumentStatus))
    return t.documents.none;
  return line.kind === "main" ? t.documents.artistContract : t.documents.other;
}

/** A party's state in words (the grid's pill). */
export const partyStateLabel = (state: PartyState) =>
  fr.framingIntel.parties.states[state];

// The states the document already says (« Aucun contrat artiste »,
// « Décision requise »): not repeated after it.
const SAID_BY_DOCUMENT: readonly PartyState[] = ["automatic", "to_choose"];

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** One party in words, for the Brief and its PDF, as a person would say it
 * (Sacha, 03/12/2026: « PDS · Artiste principal · Aucun contrat artiste ·
 * Automatique » read like a machine): « PDS (Néons) : artiste principal,
 * aucun contrat artiste », « Aya Nour : artiste invitée, contrat de
 * participation / featuring (proposé), suivi par Lina Haddad ». */
export function partyLineText(
  line: LegalPartyLine,
  ownerName: (personId: string) => string | null,
): string {
  const t = fr.framingIntel.parties;
  const head = line.titles.length
    ? `${line.name} (${line.titles.join(", ")})`
    : line.name;
  const owner =
    line.ownerId && !line.automatic ? ownerName(line.ownerId) : null;
  const document =
    line.state === "to_choose"
      ? lower(partyStateLabel(line.state))
      : lower(partyDocument(line));
  const state = SAID_BY_DOCUMENT.includes(line.state)
    ? null
    : lower(partyStateLabel(line.state));
  return `${head} : ${[
    lower(partySituation(line)),
    state ? `${document} (${state})` : document,
    owner ? t.ownedBy(owner) : null,
  ]
    .filter(Boolean)
    .join(", ")}`;
}
