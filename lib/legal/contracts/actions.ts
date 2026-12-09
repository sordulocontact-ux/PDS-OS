"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { catalogIdSchema } from "@/lib/catalog/schemas";
import { fr } from "@/lib/i18n/fr";
import {
  contractFieldsOf,
  loadAgreementsGenerated,
} from "@/lib/legal/contracts/auto-generate";
import { loadAgreements } from "@/lib/legal/contracts/queries";
import { legalOutcome } from "@/lib/legal/outcome";
import { getProject } from "@/lib/projects/queries";
import { createClient } from "@/lib/supabase/server";
import { AGREEMENT_NATURES } from "@/lib/legal/agreement-nature";
import { isOnlyPaid } from "@/lib/legal/contracts/no-deal";
import { isToDecide } from "@/lib/legal/contracts/decision-view";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import { feeCentsOf } from "@/lib/legal/contracts/fields";
import type { WriteResult } from "@/lib/utils/write-result";

// The project's side of the agreements (ticket Juridique 03). People,
// roles and values are found again on the server from the project's
// sources, never taken from the browser: the browser only says which
// person, which template, which fee.

export type AgreementActionResult =
  { ok: true; contractId?: string } | { ok: false; error: string };

const mappingSchema = z.object({
  projectId: catalogIdSchema,
  items: z
    .array(
      z.object({
        key: z.string().min(1).max(400),
        needed: z.boolean(),
        templateId: catalogIdSchema.nullable(),
        feeCents: z.number().int().positive().max(100_000_000).nullable(),
        // « Pas d'accord nécessaire »: why (required by the database).
        reason: z.string().trim().max(1000).nullable().optional(),
      }),
    )
    .max(200),
});

async function loadFor(projectId: string) {
  const access = await requireApproved();
  if (!can(access, "manage_legal")) return null;
  const project = await getProject(projectId);
  if (!project) return null;
  return {
    access,
    project,
    agreements: await loadAgreements(project, access),
  };
}

function errorOf(message: string, detail?: string | null): string {
  const t = fr.legalContracts.agreements.errors;
  // No contract before the accord of a guest artist (§ 3.5): the titles
  // concerned come as the refusal's detail.
  if (message.includes("agreement_not_validated"))
    return t.notValidated(detail?.trim() || null);
  if (message.includes("contract_fields_missing")) return t.missing;
  if (message.includes("template_not_validated")) return t.template;
  if (message.includes("mapping_template_not_validated")) return t.template;
  if (message.includes("mapping_template_incompatible")) return t.incompatible;
  if (message.includes("agreement_already_generated")) return t.already;
  if (message.includes("mapping_reason_required")) return t.reason;
  if (message.includes("mapping_reason_only_paid"))
    return fr.legalContracts.agreements.plan.onlyPaid;
  if (message.includes("agreement_nature_invalid")) return t.nature;
  return t.failed;
}

const stillToDecide = (rows: AgreementRow[]) => rows.filter(isToDecide);

const decisionSchema = z.object({
  projectId: catalogIdSchema,
  key: z.string().min(1).max(400),
  decision: z.enum(["to_confirm", "not_needed", "agreement"]),
  nature: z.enum(AGREEMENT_NATURES).nullable(),
  reason: z.string().trim().max(1000).nullable(),
  templateId: catalogIdSchema.nullable(),
  fee: z.string().trim().max(40).nullable(),
});

export type DecisionResult =
  | { ok: true; name: string; remaining: string[] }
  | { ok: false; error: string };

/**
 * One person's contractual decision, saved at once and alone (PDS MIC 3,
 * 09: « Fleetzy reste Pas d'accord nécessaire après rechargement, même si
 * les autres ne sont pas traitées »): « À confirmer », « Pas d'accord
 * nécessaire » with why, or an agreement of a nature — with or without a
 * contact, with or without a template (chosen later, to draft). The person,
 * their contact and roles are found again on the server.
 */
export async function decideAgreement(
  input: z.input<typeof decisionSchema>,
): Promise<DecisionResult> {
  const t = fr.legalContracts.agreements;
  const parsed = decisionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: t.errors.failed };
  const { decision, nature, reason, templateId, fee } = parsed.data;
  if (decision === "agreement" && !nature)
    return { ok: false, error: t.errors.nature };
  if (decision === "not_needed" && !reason)
    return { ok: false, error: t.errors.reason };
  if (decision === "not_needed" && isOnlyPaid(reason ?? ""))
    return { ok: false, error: t.plan.onlyPaid };
  const cents = decision === "agreement" && fee ? feeCentsOf(fee) : null;
  if (decision === "agreement" && fee && cents === null)
    return { ok: false, error: t.errors.fee };
  const loaded = await loadFor(parsed.data.projectId);
  if (!loaded) return { ok: false, error: fr.auth.errors.forbidden };
  const row = loaded.agreements.rows.find((r) => r.key === parsed.data.key);
  if (!row) return { ok: false, error: fr.auth.errors.forbidden };
  if (row.contract) return { ok: false, error: t.errors.already };

  const supabase = await createClient();
  const { error } = await supabase.rpc("decide_legal_agreement", {
    p_project_id: loaded.project.id,
    p_person_key: row.key,
    p_contact_id: row.contactId,
    p_roles: row.formRoles,
    p_decision: decision,
    p_nature: decision === "agreement" ? nature : null,
    p_reason: decision === "not_needed" ? reason : null,
    p_template_id:
      decision === "agreement" && row.contactId ? templateId : null,
    p_fee_cents: cents,
  });
  if (error) {
    console.error("decideAgreement:", error.message);
    return {
      ok: false,
      error:
        error.code === "42501"
          ? fr.auth.errors.forbidden
          : errorOf(error.message),
    };
  }
  // Not needed: its action of the Plan d'action and its task are retired,
  // as approveContractMapping does (same key, `contract:<person>`).
  if (decision === "not_needed") {
    const { error: retireError } = await supabase.rpc(
      "retire_legal_plan_items",
      { p_project_id: loaded.project.id, p_keys: [`contract:${row.key}`] },
    );
    if (retireError)
      console.error("decideAgreement retire:", retireError.message);
  }
  // An agreement whose values are all there is generated at once.
  const after =
    decision === "agreement" && row.contactId && templateId
      ? await loadAgreementsGenerated(loaded.project, loaded.access)
      : null;
  revalidatePath(routes.projectLegal(loaded.project.id), "layout");
  revalidatePath(routes.contracts, "layout");
  revalidatePath(routes.projectWork(loaded.project.id));
  const rows =
    after?.rows ?? (await loadAgreements(loaded.project, loaded.access)).rows;
  return {
    ok: true,
    name: row.name,
    remaining: stillToDecide(rows).map((r) => r.name),
  };
}

/**
 * « Vérifier les décisions du projet »: a check of coherence, never the way
 * decisions are saved (each one is, alone). Names those still to decide;
 * all decided, the project's contracts are marked confirmed (the journal of
 * approve_contract_mapping, nothing rewritten).
 */
export async function verifyAgreementDecisions(
  projectId: string,
): Promise<DecisionResult> {
  const id = catalogIdSchema.safeParse(projectId);
  if (!id.success) return { ok: false, error: fr.auth.errors.forbidden };
  const loaded = await loadFor(id.data);
  if (!loaded) return { ok: false, error: fr.auth.errors.forbidden };
  const remaining = stillToDecide(loaded.agreements.rows).map((r) => r.name);
  if (remaining.length === 0) {
    const supabase = await createClient();
    const { error } = await supabase.rpc("approve_contract_mapping", {
      p_project_id: loaded.project.id,
      p_items: [],
    });
    if (error) {
      console.error("verifyAgreementDecisions:", error.message);
      return { ok: false, error: errorOf(error.message) };
    }
    revalidatePath(routes.projectLegal(loaded.project.id), "layout");
  }
  return { ok: true, name: loaded.project.title, remaining };
}

/** The fee of one person's contract, changed on its line in their
 * démarche before it is generated (Sacha, 06/11/2026), as « Contrats à
 * prévoir » records it: the same need confirmed again, with this fee. */
export async function saveAgreementFee(
  projectId: string,
  key: string,
  fee: string,
): Promise<WriteResult> {
  const cents = fee.trim() ? feeCentsOf(fee.trim()) : null;
  if (fee.trim() && cents === null)
    return { ok: false, error: fr.legalContracts.agreements.errors.fee };
  const loaded = await loadFor(projectId);
  const row = loaded?.agreements.rows.find((r) => r.key === key);
  const templateId = row?.template?.id ?? row?.proposal.templateId ?? null;
  if (!row || row.contract || !templateId)
    return { ok: false, error: fr.auth.errors.forbidden };
  const result = await approveContractMapping({
    projectId,
    items: [{ key, needed: true, templateId, feeCents: cents, reason: null }],
  });
  return result.ok
    ? { ok: true, done: fr.legalContracts.checklist.feeSaved }
    : result;
}

const valueSchema = z.object({
  projectId: catalogIdSchema,
  key: z.string().min(1).max(200),
  field: z.string().regex(/^deal\.[a-z_]{1,40}$/),
  value: z.string().max(2000),
});

/** A value no source of a project gives (a deal's term: duration,
 * exclusivity…) written at its place in the contract before it is generated
 * (audit du Juridique du 04/12/2026, lot 3: a « Contrat d'artiste » said
 * « Durée manque » with no gesture); set_legal_agreement_value. The contract
 * is generated at once when it was the last value missing. */
export async function saveAgreementValue(
  input: z.input<typeof valueSchema>,
): Promise<WriteResult> {
  const parsed = valueSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: fr.legalContracts.agreements.errors.failed };
  const loaded = await loadFor(parsed.data.projectId);
  const row = loaded?.agreements.rows.find((r) => r.key === parsed.data.key);
  if (!loaded || !row?.needId || row.contract)
    return { ok: false, error: fr.auth.errors.forbidden };
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_legal_agreement_value", {
    p_need_id: row.needId,
    p_field: parsed.data.field,
    p_value: parsed.data.value,
  });
  if (error) {
    console.error("saveAgreementValue:", error.message);
    return { ok: false, error: errorOf(error.message) };
  }
  await loadAgreementsGenerated(loaded.project, loaded.access);
  revalidatePath(routes.projectLegal(loaded.project.id), "layout");
  return { ok: true, done: fr.legalDemarches.cards.valueSaved };
}

/** « Justine valide ou corrige la cartographie en une fois ». */
export async function approveContractMapping(
  input: z.input<typeof mappingSchema>,
): Promise<AgreementActionResult> {
  const parsed = mappingSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: fr.legalContracts.agreements.errors.fee };
  // A payment alone assigns no right (JUR-12): checked again here.
  if (
    parsed.data.items.some(
      (item) => !item.needed && isOnlyPaid(item.reason ?? ""),
    )
  )
    return { ok: false, error: fr.legalContracts.agreements.plan.onlyPaid };
  const loaded = await loadFor(parsed.data.projectId);
  if (!loaded) return { ok: false, error: fr.auth.errors.forbidden };

  const items = parsed.data.items.flatMap((item) => {
    const row = loaded.agreements.rows.find((r) => r.key === item.key);
    if (!row?.contactId || row.contract) return [];
    return [
      {
        contact_id: row.contactId,
        needed: item.needed,
        roles: row.formRoles,
        template_id: item.templateId,
        fee_cents: item.feeCents,
        reason: item.needed ? null : (item.reason ?? null),
      },
    ];
  });
  return legalOutcome(
    loaded.project.id,
    fr.legalContracts.agreements.plan.done,
    async () => {
      const supabase = await createClient();
      const { error } = await supabase.rpc("approve_contract_mapping", {
        p_project_id: loaded.project.id,
        p_items: items,
      });
      if (error) {
        console.error("approveContractMapping:", error.message);
        return { ok: false, error: errorOf(error.message) };
      }
      // An agreement unchecked here is not needed: its action of the Plan
      // d'action and its task are retired (UX test of 09/10/2026: « Faire
      // signer un contrat à … » stayed in Travail). Same key as the plan's
      // (lib/legal/plan/proposal.ts, `contract:<person>`).
      const notNeeded = parsed.data.items.flatMap((item) =>
        item.needed ? [] : [`contract:${item.key}`],
      );
      if (notNeeded.length > 0) {
        const { error: retireError } = await supabase.rpc(
          "retire_legal_plan_items",
          { p_project_id: loaded.project.id, p_keys: notNeeded },
        );
        if (retireError)
          console.error("approveContractMapping retire:", retireError.message);
      }
      // The agreements whose values are all there are generated at once.
      await loadAgreementsGenerated(loaded.project, loaded.access);
      revalidatePath(routes.projectLegal(loaded.project.id), "layout");
      revalidatePath(routes.contracts, "layout");
      revalidatePath(routes.projectWork(loaded.project.id));
      return { ok: true };
    },
  );
}

/** « Générer le contrat » by hand: the automatic generation
 * (auto-generate.ts) failed or has not run yet. */
export async function generateLegalContract(
  projectId: string,
  needId: string,
): Promise<AgreementActionResult> {
  const id = catalogIdSchema.safeParse(projectId);
  const need = catalogIdSchema.safeParse(needId);
  if (!id.success || !need.success)
    return { ok: false, error: fr.auth.errors.forbidden };
  const loaded = await loadFor(id.data);
  if (!loaded) return { ok: false, error: fr.auth.errors.forbidden };
  const row = loaded.agreements.rows.find((r) => r.needId === need.data);
  if (!row) return { ok: false, error: fr.auth.errors.forbidden };
  if (row.state !== "ready_to_generate")
    return { ok: false, error: errorOf("contract_fields_missing") };
  if (row.awaitingAgreement)
    return {
      ok: false,
      error: errorOf(
        "agreement_not_validated",
        row.awaitingAgreement.join(", "),
      ),
    };

  return legalOutcome(
    loaded.project.id,
    fr.legalJourney.done.contract.generated,
    async () => {
      const supabase = await createClient();
      const { data, error } = await supabase.rpc("generate_legal_contract", {
        p_need_id: need.data,
        p_fields: contractFieldsOf(row),
      });
      if (error || !data) {
        if (error) console.error("generateLegalContract:", error.message);
        return {
          ok: false,
          error: errorOf(error?.message ?? "", error?.details),
        };
      }
      revalidatePath(routes.projectLegal(loaded.project.id), "layout");
      revalidatePath(routes.contracts, "layout");
      return { ok: true, contractId: data };
    },
    // Generated from the page of a deal or of the démarche: the viewer stays
    // there, the banner says what follows (audit du 29/11/2026).
    { openNext: false },
  );
}

const reviseSchema = z.object({
  contractId: catalogIdSchema,
  body: z.string().min(1).max(200_000),
  comment: z.string().trim().min(1).max(2000),
});

/** An explicit change of clauses, kept as a new version with its reason. */
export async function reviseContractDocument(
  input: z.input<typeof reviseSchema>,
): Promise<AgreementActionResult> {
  const t = fr.legalContracts;
  const parsed = reviseSchema.safeParse(input);
  await requireApproved();
  if (!parsed.success) return { ok: false, error: fr.contracts.errors.comment };
  const supabase = await createClient();
  const { error } = await supabase.rpc("revise_contract_document", {
    p_contract_id: parsed.data.contractId,
    p_body: parsed.data.body,
    p_comment: parsed.data.comment,
  });
  if (error) {
    const message = error.message ?? "";
    if (message.includes("contract_body_unchanged"))
      return { ok: false, error: t.document.unchanged };
    if (message.includes("contract_wrong_status"))
      return { ok: false, error: fr.contracts.errors.status };
    if (error.code === "42501")
      return { ok: false, error: fr.auth.errors.forbidden };
    console.error("reviseContractDocument:", message);
    return { ok: false, error: t.agreements.errors.failed };
  }
  revalidatePath(routes.contract(parsed.data.contractId));
  return { ok: true };
}
