"use server";

import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { editableDimensions } from "@/lib/framing/analyse";
import { done, id } from "@/lib/framing/actions/shared";
import { loadFramingKnowledge } from "@/lib/framing/knowledge";
import {
  DOCUMENT_STATUSES,
  PARTY_RELATIONS,
  REASONED_STATUSES,
  legalPartyBoard,
  type LegalPartyLine,
} from "@/lib/framing/legal-parties";
import { naturesFor } from "@/lib/framing/legal-party-words";
import { fail, type ActionResult } from "@/lib/framing/result";
import { AGREEMENT_NATURES } from "@/lib/legal/agreement-nature";
import { decideAgreement } from "@/lib/legal/contracts/actions";
import { isOnlyPaid } from "@/lib/legal/contracts/no-deal";
import { loadAgreements } from "@/lib/legal/contracts/queries";
import { getProject } from "@/lib/projects/queries";
import { createClient } from "@/lib/supabase/server";

type FramingRow = {
  document_status: string;
  relation: string | null;
  contract_id: string | null;
  owner_person_id: string | null;
  note: string | null;
};

/** The party's row of the Cadrage, written as a person (RLS: the project's
 * owner, while « Cadre juridique » is open). Who decided is written by SQL. */
async function writeParty(
  projectId: string,
  organizationId: string,
  line: LegalPartyLine,
  row: FramingRow,
) {
  const supabase = await createClient();
  const values = { ...row, roles: line.roles };
  return line.decision
    ? supabase
        .from("framing_legal_parties")
        .update(values)
        .eq("id", line.decision.id)
    : supabase.from("framing_legal_parties").insert({
        ...values,
        organization_id: organizationId,
        project_id: projectId,
        party_key: line.key,
        name: line.name,
        contact_id: line.contactId,
      });
}

async function partyOf(projectId: string, key: string) {
  const access = await requireApproved();
  const k = await loadFramingKnowledge(projectId, access);
  if (!k || !access.organizationId) return null;
  const line = legalPartyBoard(k).lines.find((l) => l.key === key);
  if (!line) return null;
  return { access, k, line, organizationId: access.organizationId };
}

/**
 * A person qualifies a party that is not an artist (PROJ-BUG-03): the main
 * artist, a studio or a provider of the team. The party, its name, contact
 * and roles are read again on the server from the project's records, never
 * taken from the client; « Existant » only with a signed contract of
 * Contrats the contact is party to; « Non nécessaire » and « Non applicable »
 * only with a reason; a relation with PDS only for a party that is not an
 * artist. An artist's contract is decidePartyContract's.
 */
const qualifyInput = z.object({
  key: z.string().trim().min(1).max(200),
  relation: z.enum(PARTY_RELATIONS).nullable(),
  status: z.enum(DOCUMENT_STATUSES),
  contractId: id.nullable(),
  ownerPersonId: id.nullable(),
  note: z
    .string()
    .trim()
    .max(500)
    .transform((v) => v || null),
});

export async function qualifyLegalParty(
  projectId: string,
  values: z.input<typeof qualifyInput>,
): Promise<ActionResult> {
  const p = qualifyInput.safeParse(values);
  if (!p.success || !id.safeParse(projectId).success)
    return fail("invalid_input");
  const v = p.data;
  const found = await partyOf(projectId, v.key);
  if (!found || found.line.kind === "artist") return fail("not_found");
  const { k, line } = found;

  const contract = v.contractId
    ? line.contracts.find((c) => c.id === v.contractId)
    : null;
  if (v.contractId && !contract) return fail("invalid_input");
  if (v.status === "existing" && contract?.status !== "signed")
    return fail("invalid_input");
  if (REASONED_STATUSES.includes(v.status) && !v.note)
    return fail("reason_required");
  if (
    v.ownerPersonId &&
    !k.framing.members.some((m) => m.personId === v.ownerPersonId)
  )
    return fail("invalid_owner");

  const { error } = await writeParty(projectId, found.organizationId, line, {
    relation: line.kind === "other" ? v.relation : null,
    document_status: v.status,
    contract_id: contract?.id ?? null,
    owner_person_id: v.ownerPersonId,
    note: REASONED_STATUSES.includes(v.status) ? v.note : null,
  });
  return done(projectId, error);
}

/**
 * The nature of an artist's contract, or « Pas d'accord nécessaire » with
 * why (PDS MIC 3, 02), chosen in the Cadrage: saved as the Juridique's own
 * decision of the person (decideAgreement → decide_legal_agreement, the
 * Juridique reads the same), never a second nature. The Cadrage's row keeps
 * its responsible and the matching status (« À préparer », « Non
 * nécessaire »), for what reads it (the plan's settled parties). Refused
 * once the Cadrage's « Cadre juridique » is closed, and without the right to
 * decide the Juridique's contracts.
 */
const contractInput = z.object({
  key: z.string().trim().min(1).max(200),
  decision: z.enum(["agreement", "not_needed"]),
  nature: z.enum(AGREEMENT_NATURES).nullable(),
  reason: z.string().trim().max(500).nullable(),
});

export async function decidePartyContract(
  projectId: string,
  values: z.input<typeof contractInput>,
): Promise<ActionResult> {
  const p = contractInput.safeParse(values);
  if (!p.success || !id.safeParse(projectId).success)
    return fail("invalid_input");
  const v = p.data;
  if (v.decision === "agreement" && !v.nature) return fail("invalid_input");
  if (v.decision === "not_needed" && (!v.reason || isOnlyPaid(v.reason)))
    return fail("reason_required");
  const found = await partyOf(projectId, v.key);
  if (!found || found.line.kind !== "artist") return fail("not_found");
  const { access, k, line } = found;
  if (!can(access, "manage_legal")) return fail("forbidden");
  if (!editableDimensions(k)("legal")) return fail("stage_locked");
  if (v.nature && !naturesFor(line).includes(v.nature))
    return fail("invalid_input");
  if (line.agreement.kind === "agreement" && line.agreement.generated)
    return fail("already_decided");

  // The person as the Juridique knows them: their key in its list.
  const project = await getProject(projectId);
  if (!project) return fail("not_found");
  const { rows } = await loadAgreements(project, access);
  const row = rows.find(
    (r) =>
      line.juridiqueKeys.includes(r.key) ||
      (line.contactId !== null && r.contactId === line.contactId),
  );
  if (!row) return fail("not_found");

  // The Cadrage's row first: its RLS refuses a closed dimension.
  const { error } = await writeParty(projectId, found.organizationId, line, {
    relation: null,
    document_status: v.decision === "agreement" ? "to_prepare" : "not_needed",
    contract_id: null,
    owner_person_id: line.decision?.owner_person_id ?? null,
    note: v.decision === "not_needed" ? v.reason : null,
  });
  if (error) return done(projectId, error);
  const decided = await decideAgreement({
    projectId,
    key: row.key,
    decision: v.decision,
    nature: v.decision === "agreement" ? v.nature : null,
    reason: v.decision === "not_needed" ? v.reason : null,
    templateId: null,
    fee: null,
  });
  if (!decided.ok) {
    console.error("decidePartyContract:", decided.error);
    return fail("generic");
  }
  return done(projectId, null);
}

/** « Responsable du dossier » of a party: a member of the project, or back
 * to its owner. Only once the party has its decision (its row). */
const ownerInput = z.object({
  key: z.string().trim().min(1).max(200),
  ownerPersonId: id.nullable(),
});

export async function setPartyOwner(
  projectId: string,
  values: z.input<typeof ownerInput>,
): Promise<ActionResult> {
  const p = ownerInput.safeParse(values);
  if (!p.success || !id.safeParse(projectId).success)
    return fail("invalid_input");
  const v = p.data;
  const found = await partyOf(projectId, v.key);
  if (!found) return fail("not_found");
  const { line } = found;
  if (
    v.ownerPersonId &&
    !found.k.framing.members.some((m) => m.personId === v.ownerPersonId)
  )
    return fail("invalid_owner");
  if (line.decision) {
    const supabase = await createClient();
    const { error } = await supabase
      .from("framing_legal_parties")
      .update({ owner_person_id: v.ownerPersonId })
      .eq("id", line.decision.id);
    return done(projectId, error);
  }
  // An agreement decided in the Juridique: its row, « À préparer », now.
  if (line.agreement.kind !== "agreement") return fail("not_found");
  const { error } = await writeParty(projectId, found.organizationId, line, {
    relation: null,
    document_status: "to_prepare",
    contract_id: null,
    owner_person_id: v.ownerPersonId,
    note: null,
  });
  return done(projectId, error);
}
