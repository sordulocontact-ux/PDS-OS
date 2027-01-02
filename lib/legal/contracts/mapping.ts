// The mapping of a project's agreements (ticket Juridique 03, « Personne →
// besoin → template proposé → document existant »), proposed by the code:
// a validated template whose roles meet the person's, the fee their fiche
// gave. Justine corrects and approves it at once. Pure.

import type { ContractState } from "@/lib/contracts/types";
import {
  natureOfContractType,
  proposedNature,
  type AgreementNature,
} from "@/lib/legal/agreement-nature";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import {
  FIELD_HOME,
  isContractField,
  type FieldSource,
} from "@/lib/legal/contracts/fields";
import {
  isBlocking,
  providerOf,
  valueStatus,
  type ValueProvider,
  type ValueStatus,
} from "@/lib/legal/contracts/completeness";
import { contractFieldLabel } from "@/lib/legal/contracts/field-label";
import { guestTemplateRank } from "@/lib/legal/contracts/guest-order";
import {
  agreementStateOf,
  type AgreementState,
} from "@/lib/legal/contracts/state";
import type { ContractTemplate } from "@/lib/legal/contracts/templates";
import { fieldValues, type ValueContext } from "@/lib/legal/contracts/values";
import type { FormPerson } from "@/lib/legal/forms/people";
import type { FormRole } from "@/lib/legal/forms/definition";

const fr = { legalContracts };

export type StoredNeed = {
  id: string;
  contactId: string;
  roles: string[];
  templateId: string | null;
  feeCents: number | null;
  contractId: string | null;
  // PDS MIC 3: its nature; null for a need made before natures (then read
  // from its contract type).
  nature?: AgreementNature | null;
  contractType?: string | null;
  // The values written in the contract before its generation (deal.*).
  typedValues?: Record<string, string>;
};

/** A decision saved alone for a person (legal_agreement_decisions). */
export type StoredDecision = {
  personKey: string;
  contactId: string | null;
  decision: "to_confirm" | "not_needed" | "agreement";
  nature: AgreementNature | null;
  reason: string | null;
};

/** Each person's contractual decision (PDS MIC 3, 08): apart from their
 * fiche, never a draft kept in the browser. */
export type AgreementDecision =
  | { kind: "undecided" }
  | { kind: "to_confirm" }
  | { kind: "not_needed"; reason: string }
  | { kind: "agreement"; nature: AgreementNature };

/** Where a person's fiche stands, as its list says it (legal_forms). */
export type AgreementFiche =
  | "none"
  | "link_generated"
  | "sent"
  | "action_required"
  | "complete"
  | "expired";

export type AgreementField = {
  id: string;
  label: string;
  value: string | null;
  source: FieldSource | null;
  // Where it is kept: where a missing value is filled in.
  home: FieldSource;
  // JUR-16: its state, whether it blocks, who provides it.
  status: ValueStatus;
  required: boolean;
  provider: ValueProvider;
  // {{titre.nom}} missing for a title « à nommer »: named where it is read.
  nameTitle?: NonNullable<ValueContext["unnamedTitle"]>;
};

export type AgreementRow = {
  key: string;
  name: string;
  contactId: string | null;
  // Credited only on a collective's abandoned titles: no contract drafted
  // for them (agreementsToGenerate).
  onlyAbandoned?: boolean;
  creditRoles: FormPerson["creditRoles"];
  formRoles: FormRole[];
  // A guest artist featured on the project's titles.
  featuring: boolean;
  // Their fiche and their decision: two separate states (PDS MIC 3, 08).
  fiche: AgreementFiche;
  decision: AgreementDecision;
  needId: string | null;
  contract: {
    id: string;
    state: ContractState;
    // JUR-11: back signed by the person's link, and signed for PDS.
    returned: boolean;
    countersigned: boolean;
  } | null;
  // Its text ({{…}} kept) so the contract reads as a document before it is
  // generated, each missing value at its place (audit du 04/12/2026, lot 3).
  template: { id: string; name: string; version: number; body: string } | null;
  // Validated templates meant for these roles, best match first.
  compatible: Array<{ id: string; label: string }>;
  // What the mapping form starts from.
  proposal: {
    needed: boolean;
    templateId: string | null;
    feeCents: number | null;
    feeFromFiche: boolean;
    // The nature its roles call for (agreement-nature.ts), else none.
    nature: AgreementNature | null;
  };
  // A contract with this person not generated from the mapping.
  existing: { id: string; title: string } | null;
  state: AgreementState;
  fields: AgreementField[];
  financialNeedCents: number | null;
  // « Pas d'accord nécessaire », with why (legal_no_agreement_reasons).
  noAgreementReason: string | null;
  // A collective's guest artist whose accord is not validated (§ 3.5 of
  // Ibé's 18/11/2026): the titles awaited. The contract is not drafted
  // before (lib/legal/title-contracts-rules.ts); set by loadAgreements.
  awaitingAgreement?: string[] | null;
  // A template asked of the direction for them, still to validate: its
  // name (lib/legal/journey-context.ts); the contract waits for it.
  requestedTemplate?: string | null;
  // The latest template asked for them was refused by the direction (its
  // name): the project's owner sends a new version (proto validé le
  // 07/12/2026).
  refusedTemplate?: string | null;
};

export type MappingInput = {
  people: FormPerson[];
  needs: StoredNeed[];
  templates: ContractTemplate[];
  contracts: Array<{
    id: string;
    title: string;
    state: ContractState;
    partyIds: string[];
    // JUR-11: back signed by the person's link, and signed for PDS.
    returned?: boolean;
    countersigned?: boolean;
  }>;
  contextOf: Map<string, Omit<ValueContext, "feeCents">>;
  ficheFeeOf: Map<string, number>;
  // The amount of the person's deal, when their fiche gives none.
  dealFeeOf?: Map<string, number>;
  // The direction's template for the project's guests.
  guestTemplateId?: string | null;
  financialNeedOf: Map<string, number>;
  // Contacts whose fiche is out, not back yet (JUR-16).
  ficheWaitingOf?: Set<string>;
  // Why no agreement is needed, by contact.
  noAgreementOf?: Map<string, string>;
  // The decisions saved alone, by person (legal_agreement_decisions).
  decisions?: StoredDecision[];
  // The latest fiche of each contact.
  ficheOf?: Map<string, AgreementFiche>;
};

const overlap = (a: readonly string[], b: readonly string[]) =>
  a.filter((x) => b.includes(x)).length;

export function agreementRows(input: MappingInput): AgreementRow[] {
  const templateById = new Map(input.templates.map((t) => [t.id, t]));
  const validated = input.templates.filter((t) => t.status === "validated");

  return input.people.map((person): AgreementRow => {
    const need = person.contactId
      ? (input.needs.find((n) => n.contactId === person.contactId) ?? null)
      : null;
    const generated = need?.contractId
      ? (input.contracts.find((c) => c.id === need.contractId) ?? null)
      : null;
    const existing = person.contactId
      ? (input.contracts.find(
          (c) =>
            c.id !== need?.contractId && c.partyIds.includes(person.contactId!),
        ) ?? null)
      : null;
    // Choosing the template chooses the contract's language (Ibé,
    // 18/11/2026): an English one says so, and French comes first, so the
    // template proposed stays a French one unless only English fits. A guest
    // in featuring: a participation's template before an assignment that is
    // also a performer's (demo to Ibé, 12/2026).
    const nature = proposedNature({
      ...person,
      featuring: person.performer?.featuring === true,
    });
    const fits = (t: ContractTemplate) =>
      Number(natureOfContractType(t.type) === nature);
    const compatible = validated
      .filter((t) => overlap(t.roles, person.formRoles) > 0)
      .sort(
        (a, b) =>
          (person.performer?.featuring
            ? guestTemplateRank(b, input.guestTemplateId ?? null) -
              guestTemplateRank(a, input.guestTemplateId ?? null)
            : 0) ||
          fits(b) - fits(a) ||
          overlap(b.roles, person.formRoles) -
            overlap(a.roles, person.formRoles) ||
          Number(a.language === "en") - Number(b.language === "en"),
      )
      .map((t) => ({
        id: t.id,
        label: [
          `${t.name} · v${t.version}`,
          t.language === "en" ? fr.legalContracts.languages.en : null,
        ]
          .filter(Boolean)
          .join(" · "),
      }));
    const ficheFee = person.contactId
      ? (input.ficheFeeOf.get(person.contactId) ?? null)
      : null;

    const template = need?.templateId
      ? (templateById.get(need.templateId) ?? null)
      : null;
    const ctx = person.contactId
      ? input.contextOf.get(person.contactId)
      : undefined;
    const values = ctx
      ? fieldValues({
          ...ctx,
          feeCents: need?.feeCents ?? null,
          typed: need?.typedValues,
          language: template?.language ?? "fr",
        })
      : null;
    const fields: AgreementField[] = (template?.fields ?? []).map((id) => {
      // A field the app does not know is typed on the contract.
      const typed = need?.typedValues?.[id]?.trim();
      const found = isContractField(id)
        ? (values?.[id] ?? null)
        : typed
          ? { value: typed, source: "typed" as const, notApplicable: false }
          : null;
      const home = isContractField(id) ? FIELD_HOME[id] : "typed";
      const status = valueStatus({
        id,
        value: found?.value ?? null,
        source: found?.source ?? null,
        notApplicable: found?.notApplicable === true,
        ficheWaiting: person.contactId
          ? (input.ficheWaitingOf?.has(person.contactId) ?? false)
          : false,
      });
      return {
        id,
        label: contractFieldLabel(id),
        ...(id === "titre.nom" && !found && ctx?.unnamedTitle
          ? { nameTitle: ctx.unnamedTitle }
          : {}),
        value: found?.value ?? null,
        source: found?.source ?? null,
        home,
        status,
        // Every value its template writes is required, unless it does not
        // apply to this person.
        required: status !== "not_applicable",
        provider: providerOf(home),
      };
    });
    const ready =
      template?.status === "validated" &&
      fields.every((f) => !isBlocking(f.status));
    // A generated contract, a need or a reason (the tables every reader
    // uses) come first; else the decision saved for the person (found by
    // their contact, else their key: decided before their contact existed).
    const saved =
      (person.contactId
        ? input.decisions?.find((d) => d.contactId === person.contactId)
        : undefined) ??
      input.decisions?.find((d) => d.personKey === person.key);
    const contactReason = person.contactId
      ? (input.noAgreementOf?.get(person.contactId) ?? null)
      : null;
    const noAgreementReason = need
      ? null
      : (contactReason ??
        (saved?.decision === "not_needed" ? saved.reason : null));
    const decision: AgreementDecision = need
      ? {
          kind: "agreement",
          nature:
            need.nature ??
            (saved?.decision === "agreement" ? saved.nature : null) ??
            natureOfContractType(
              template ? template.type : (need.contractType ?? null),
            ),
        }
      : noAgreementReason !== null
        ? { kind: "not_needed", reason: noAgreementReason }
        : saved?.decision === "agreement" && saved.nature
          ? { kind: "agreement", nature: saved.nature }
          : saved?.decision === "to_confirm"
            ? { kind: "to_confirm" }
            : { kind: "undecided" };
    const featuring = person.performer?.featuring === true;

    return {
      key: person.key,
      name: person.name,
      contactId: person.contactId,
      creditRoles: person.creditRoles,
      formRoles: person.formRoles,
      featuring,
      fiche: person.contactId
        ? (input.ficheOf?.get(person.contactId) ?? "none")
        : "none",
      decision,
      needId: need?.id ?? null,
      contract: generated
        ? {
            id: generated.id,
            state: generated.state,
            returned: generated.returned ?? false,
            countersigned: generated.countersigned ?? false,
          }
        : null,
      template: template
        ? {
            id: template.id,
            name: template.name,
            version: template.version,
            body: template.body,
          }
        : null,
      compatible,
      proposal: need
        ? {
            needed: true,
            templateId: need.templateId,
            feeCents: need.feeCents,
            feeFromFiche: false,
            nature: proposedNature({ ...person, featuring }),
          }
        : {
            needed: person.contactId !== null && existing === null,
            templateId: compatible[0]?.id ?? null,
            feeCents:
              ficheFee ??
              (person.contactId
                ? (input.dealFeeOf?.get(person.contactId) ?? null)
                : null),
            feeFromFiche: ficheFee !== null,
            nature: proposedNature({ ...person, featuring }),
          },
      existing: existing ? { id: existing.id, title: existing.title } : null,
      state: agreementStateOf({
        // An agreement decided before the person had a contact is planned
        // too: it waits for their fiche.
        mapped: need !== null || decision.kind === "agreement",
        notNeeded: noAgreementReason !== null,
        contract: generated?.state ?? null,
        ready,
      }),
      fields,
      financialNeedCents: need?.contractId
        ? (input.financialNeedOf.get(need.contractId) ?? null)
        : null,
      noAgreementReason,
    };
  });
}
