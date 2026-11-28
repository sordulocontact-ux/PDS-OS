// The contract of each party of the Cadrage's legal frame (retours d'Ibé
// « PDS MIC 3 », 02), read from the Juridique's own decision of the person
// (project_agreement_natures, 20261128191101): one source for the nature, the
// Cadrage and the Juridique read and write the same. Which decision wins
// follows agreementRows (lib/legal/contracts/mapping.ts): an approved need,
// then a « pas d'accord nécessaire » of the contact, then the decision saved
// for the person (by their contact, else by their key). The document PDS
// proposes for a nature is code, never the model's (CLAUDE.md, rule 6).
// Client-safe, pure.

import {
  isAgreementNature,
  natureOfContractType,
  type AgreementNature,
} from "@/lib/legal/agreement-nature";

/** One row of project_agreement_natures. */
export type StoredAgreement = {
  source: string;
  personKey: string | null;
  contactId: string | null;
  decision: string | null;
  nature: string | null;
  contractType: string | null;
  generated: boolean;
};

/** What the Juridique holds for one person. */
export type PartyAgreement =
  | { kind: "undecided" }
  | { kind: "to_confirm" }
  | { kind: "not_needed" }
  | { kind: "agreement"; nature: AgreementNature; generated: boolean };

/** How the person is known to the Juridique: their keys in its list of
 * people (their credited name, « contact:<id> », « artist:<id> ») and their
 * contact. */
export type PartyIds = { keys: string[]; contactId: string | null };

const natureOf = (value: string | null): AgreementNature | null =>
  isAgreementNature(value) ? value : null;

export function agreementOf(
  rows: readonly StoredAgreement[],
  ids: PartyIds,
): PartyAgreement {
  const byContact = (source: string) =>
    ids.contactId
      ? rows.find((r) => r.source === source && r.contactId === ids.contactId)
      : undefined;
  const saved =
    byContact("decision") ??
    rows.find(
      (r) =>
        r.source === "decision" &&
        r.personKey !== null &&
        ids.keys.includes(r.personKey),
    );
  const need = byContact("need");
  if (need)
    return {
      kind: "agreement",
      nature:
        natureOf(need.nature) ??
        (saved?.decision === "agreement" ? natureOf(saved.nature) : null) ??
        natureOfContractType(need.contractType),
      generated: need.generated,
    };
  if (byContact("reason") || saved?.decision === "not_needed")
    return { kind: "not_needed" };
  const nature =
    saved?.decision === "agreement" ? natureOf(saved.nature) : null;
  if (nature) return { kind: "agreement", nature, generated: false };
  if (saved?.decision === "to_confirm") return { kind: "to_confirm" };
  return { kind: "undecided" };
}

/** The project's default natures (« Règles du projet » of the Juridique). */
export function rulesOf(rows: readonly StoredAgreement[]) {
  return {
    artist: natureOf(
      rows.find((r) => r.source === "rule_artist")?.nature ?? null,
    ),
    beatmaker: natureOf(
      rows.find((r) => r.source === "rule_beatmaker")?.nature ?? null,
    ),
  };
}

/** The Juridique confirmed the dossier (its Confirmation step). */
export const legalConfirmed = (rows: readonly StoredAgreement[]) =>
  rows.some((r) => r.source === "intake" && r.decision === "confirmed");
