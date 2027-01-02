"use server";

import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { catalogIdSchema } from "@/lib/catalog/schemas";
import { fr } from "@/lib/i18n/fr";
import { SACEM_725_FIELDS } from "@/lib/legal/formalities/definition";
import { run } from "@/lib/legal/formalities/run";
import { openSignerPages } from "@/lib/legal/formalities/signer-pages";
import { addLegalPlanItems } from "@/lib/legal/plan/actions";

// The steps after the dossier (ticket Juridique 06): the bulletin, its
// signatures, the deposit, the processing, a correction, the result —
// registered, to correct or rejected (recette Juridique V1, JUR-03), each
// proof a PDF the team deposits in the formality's folder.

// <org>/proofs/<formality>/<uuid>.pdf, checked again by the storage policy
// and by the SQL function that records it.
const proofPath = z
  .string()
  .regex(/^[0-9a-f-]{36}\/proofs\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.pdf$/);

/** Where the browser uploads a proof of this formality. */
export async function openFormalityProof(
  formalityId: string,
): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  const access = await requireApproved();
  if (
    !id.safeParse(formalityId).success ||
    !can(access, "manage_legal") ||
    !access.organizationId
  )
    return { ok: false, error: fr.auth.errors.forbidden };
  return {
    ok: true,
    path: `${access.organizationId}/proofs/${formalityId}/${crypto.randomUUID()}.pdf`,
  };
}

const id = catalogIdSchema;
const done = fr.legalJourney.done.formality;
const KEYS = SACEM_725_FIELDS.map((f) => f.key);

export async function generateFormality(
  projectId: string,
  formalityId: string,
) {
  const p = z
    .object({ projectId: id, formalityId: id })
    .safeParse({ projectId, formalityId });
  if (!p.success)
    return { ok: false as const, error: fr.auth.errors.forbidden };
  return run(
    projectId,
    async (s) => {
      const generated = await s.rpc("generate_formality_document", {
        p_formality_id: formalityId,
      });
      // « Not ready » says nothing: what misses is named.
      if (generated.error?.message.includes("formality_not_ready")) {
        const { data } = await s.rpc("formality_missing", {
          p_formality_id: formalityId,
        });
        if (data?.length)
          return {
            error: { message: "formality_missing", details: data.join(",") },
          };
      }
      // Each signer's private page, made with the version to sign.
      if (!generated.error) await openSignerPages(projectId, formalityId);
      return generated;
    },
    done.generated,
  );
}

export async function formalityStep(
  projectId: string,
  formalityId: string,
  action: "partial" | "submit" | "processing" | "reject" | "restart",
  text: string,
  // The deposit's receipt and its day (submit).
  file?: string,
  on?: string,
) {
  const p = z
    .object({
      projectId: id,
      formalityId: id,
      text: z.string().trim().max(2000),
      file: proofPath.optional(),
      on: z.iso.date().optional(),
    })
    .safeParse({ projectId, formalityId, text, file, on });
  if (!p.success)
    return { ok: false as const, error: fr.auth.errors.forbidden };
  return run(
    projectId,
    (s) =>
      action === "partial"
        ? s.rpc("declare_formality_partial", {
            p_formality_id: formalityId,
            p_reason: p.data.text,
          })
        : action === "submit"
          ? s.rpc("submit_formality", {
              p_formality_id: formalityId,
              p_proof: p.data.text,
              p_file: p.data.file,
              p_on: p.data.on,
            })
          : action === "reject"
            ? s.rpc("reject_formality", {
                p_formality_id: formalityId,
                p_reason: p.data.text,
              })
            : action === "restart"
              ? s.rpc("restart_formality", { p_formality_id: formalityId })
              : s.rpc("mark_formality_processing", {
                  p_formality_id: formalityId,
                }),
    {
      partial: done.partial,
      submit: done.submitted,
      processing: done.processing,
      reject: done.rejected,
      restart: done.restarted,
    }[action],
  );
}

export async function requireFormalityAction(
  projectId: string,
  formalityId: string,
  fields: string[],
  note: string,
) {
  const p = z
    .object({
      projectId: id,
      formalityId: id,
      fields: z.array(z.enum(KEYS as [string, ...string[]])).min(1),
      note: z.string().trim().max(2000),
    })
    .safeParse({ projectId, formalityId, fields, note });
  if (!p.success)
    return { ok: false as const, error: fr.legalFormalities.errors.reason };
  return run(
    projectId,
    (s) =>
      s.rpc("require_formality_action", {
        p_formality_id: formalityId,
        p_fields: p.data.fields,
        p_note: p.data.note,
      }),
    done.actionRequired,
  );
}

export async function completeFormality(
  projectId: string,
  formalityId: string,
  proof: string,
  externalId: string,
  iswc: string,
  file: string,
) {
  const p = z
    .object({
      projectId: id,
      formalityId: id,
      proof: z.string().trim().max(2000),
      externalId: z.string().trim().max(100),
      iswc: z.string().trim().max(20),
      file: proofPath,
    })
    .safeParse({ projectId, formalityId, proof, externalId, iswc, file });
  if (!p.success)
    return { ok: false as const, error: fr.auth.errors.forbidden };
  return run(
    projectId,
    (s) =>
      s.rpc("complete_formality", {
        p_formality_id: formalityId,
        p_proof: p.data.proof,
        p_external_id: p.data.externalId || null,
        p_iswc: p.data.iswc || null,
        p_file: p.data.file,
      }),
    done.completed,
  );
}

const ELEMENTS = [
  "topline",
  "sample",
  "interpolation",
  "cover",
  "other",
] as const;

/** A work the title borrows from, declared from its bulletin (Sacha,
 * 02/01/2027): one more authorisation to obtain, in the plan at once. */
export async function addBorrowing(input: {
  projectId: string;
  masterId: string;
  formalityId: string;
  element: string;
  work: string;
  author: string;
}) {
  const p = z
    .object({
      projectId: id,
      masterId: id,
      formalityId: id,
      element: z.enum(ELEMENTS),
      work: z.string().trim().min(1).max(300),
      author: z.string().trim().max(300),
    })
    .safeParse(input);
  if (!p.success)
    return {
      ok: false as const,
      error: fr.legalBulletin.borrowing.workMissing,
    };
  const d = p.data;
  const result = await run(d.projectId, (s) =>
    s.rpc("add_formality_clearance", {
      p_formality_id: d.formalityId,
      p_element: d.element,
      p_work: d.work,
      p_author: d.author || undefined,
    }),
  );
  if (result.ok) await addLegalPlanItems(d.projectId, d.masterId);
  return result;
}
