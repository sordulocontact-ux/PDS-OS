// The nature of an agreement (retours d'Ibé « PDS MIC 3 », 15/11/2026): one
// notion for the whole app — the contracts of the intervenants, the
// confirmation by title, the Cadrage's legal frame. Chosen without any
// contract template (the template is chosen later, to draft); kept in
// legal_agreement_needs.agreement_nature and legal_agreement_decisions.nature
// (20261128190101). Client-safe, pure.

import type { ContributorRole } from "@/lib/catalog/master/rules";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import type { FormRole } from "@/lib/legal/forms/definition";

export const AGREEMENT_NATURES = [
  "licence",
  "coproduction",
  "participation",
  "instrumental_licence",
  // A project of its own's main artist (audit du Juridique, 05/12/2026,
  // 20261206160201): their contract with the label.
  "artist_contract",
  "other",
] as const;
export type AgreementNature = (typeof AGREEMENT_NATURES)[number];

export const isAgreementNature = (value: unknown): value is AgreementNature =>
  typeof value === "string" &&
  (AGREEMENT_NATURES as readonly string[]).includes(value);

/** Its words (« Licence instrumentale »). */
export const agreementNatureLabel = (nature: AgreementNature) =>
  legalContracts.natures[nature];

/** The natures, in their order, as the items of a choice. */
export const agreementNatureItems = () =>
  Object.fromEntries(
    AGREEMENT_NATURES.map((n) => [n, agreementNatureLabel(n)]),
  ) as Record<AgreementNature, string>;

/**
 * The nature proposed from what the person does on the titles (pre-filled,
 * corrigeable): a guest artist in featuring → participation; a composer or
 * a beatmaker (compositeur·rice, possibly producteur·rice musical·e) → the
 * licence of the instrumental. Nothing otherwise: no guess.
 */
export function proposedNature(person: {
  creditRoles: readonly ContributorRole[];
  formRoles: readonly FormRole[];
  featuring?: boolean;
}): AgreementNature | null {
  if (person.featuring) return "participation";
  if (
    person.creditRoles.includes("composer") ||
    person.formRoles.includes("composer")
  )
    return "instrumental_licence";
  if (person.formRoles.includes("performer")) return "artist_contract";
  return null;
}

/** The nature a contract type gives when none was chosen (a need made from
 * a template before natures existed). */
export function natureOfContractType(type: string | null): AgreementNature {
  switch (type) {
    case "license":
      return "licence";
    case "coproduction":
      return "coproduction";
    case "artist":
      return "participation";
    default:
      return "other";
  }
}
