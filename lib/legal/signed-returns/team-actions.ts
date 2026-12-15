"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { emailOutcome } from "@/lib/email/outcome";
import { emailContractSigner } from "@/lib/contracts/signer-email";
import { routes } from "@/lib/auth/redirects";
import { fr } from "@/lib/i18n/fr";
import { legalOutcome } from "@/lib/legal/outcome";
import { run } from "@/lib/legal/formalities/run";
import { ensureContactLink } from "@/lib/portal/ensure-contact-link";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

// The team's side of what comes back signed (20261020070101): a contract
// sent on the person's private link or handed otherwise (how, and the day);
// a signature of the bulletin made otherwise, with its day.

const t = fr.signedReturns.team;
const day = z.iso.date();

export async function sendContract(input: {
  projectId: string;
  contractId: string;
  via: "link" | "other";
  how?: string;
  on?: string;
  // The e-mail's message, written in the step (MailCard).
  message?: string;
}): Promise<WriteResult> {
  const v = z
    .object({
      projectId: z.uuid(),
      contractId: z.uuid(),
      via: z.enum(["link", "other"]),
      how: z.string().trim().max(200).optional(),
      on: day.optional(),
      message: z.string().trim().max(2000).optional(),
    })
    .safeParse(input);
  if (!v.success) return { ok: false, error: t.errors.failed };
  if (v.data.via === "other" && !v.data.how)
    return { ok: false, error: t.errors.how };
  if (v.data.via === "other" && !v.data.on)
    return { ok: false, error: t.errors.date };
  await requireApproved();
  return legalOutcome(
    v.data.projectId,
    fr.legalJourney.done.contract.sent,
    async () => {
      const supabase = await createClient();
      // On their page: made first when they have none yet, so « Envoyer à
      // … » never stops at « Créer son lien privé ».
      if (v.data.via === "link") {
        const { data: need } = await supabase
          .from("legal_agreement_needs")
          .select("contact_id")
          .eq("contract_id", v.data.contractId)
          .maybeSingle();
        if (need?.contact_id)
          await ensureContactLink(v.data.projectId, need.contact_id);
      }
      const { error } = await supabase.rpc("send_contract", {
        p_contract_id: v.data.contractId,
        p_via: v.data.via,
        p_how: v.data.via === "other" ? (v.data.how ?? null) : null,
        p_on: v.data.via === "other" ? (v.data.on ?? null) : null,
      });
      if (error) {
        const m = error.message ?? "";
        console.error("sendContract:", error.code, m);
        if (m.includes("contact_link_missing"))
          return { ok: false, error: t.errors.noLink };
        if (m.includes("agreement_not_validated"))
          return {
            ok: false,
            error: t.errors.agreementPending(error.details || null),
          };
        if (error.code === "23514") return { ok: false, error: t.errors.date };
        if (error.code === "42501" || m.includes("contract_not_allowed"))
          return { ok: false, error: fr.contracts.errors.forbidden };
        if (m.includes("contract_wrong_status"))
          return { ok: false, error: fr.contracts.errors.status };
        return { ok: false, error: t.errors.failed };
      }
      revalidatePath(routes.project(v.data.projectId), "layout");
      revalidatePath(routes.contract(v.data.contractId));
      if (v.data.via !== "link") return { ok: true };
      // On their private link: PDS OS e-mails the signer itself when it can.
      const sent = await emailContractSigner(
        v.data.contractId,
        "send",
        v.data.message || null,
      );
      return emailOutcome(sent, {
        sent: fr.contracts.now.auto.sendDone,
        failed: fr.contracts.now.auto.sendFailed,
      });
    },
  );
}

/** « Signer pour PDS Éditions » (JUR-03): the direction signs the house's
 * line of the bulletin in PDS OS — the SQL checks who (validate) and which
 * line (the house's, current version). */
export async function signFormalityForHouse(
  projectId: string,
  signatureId: string,
) {
  const p = z
    .object({ projectId: z.uuid(), signatureId: z.uuid() })
    .safeParse({ projectId, signatureId });
  if (!p.success)
    return { ok: false as const, error: fr.auth.errors.forbidden };
  return run(
    p.data.projectId,
    (s) =>
      s.rpc("sign_formality_for_house", { p_signature_id: p.data.signatureId }),
    fr.legalJourney.done.formality.signedForHouse,
  );
}

/** « A signé autrement » + « Signé le » + the signed bulletin scanned, in
 * the formality's folder (JUR-11): the scan is the proof. */
export async function noteFormalitySignature(
  projectId: string,
  signatureId: string,
  signedOn: string,
  file: string,
) {
  const p = z
    .object({
      projectId: z.uuid(),
      signatureId: z.uuid(),
      signedOn: day,
      file: z
        .string()
        .regex(/^[0-9a-f-]{36}\/proofs\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.pdf$/),
    })
    .safeParse({ projectId, signatureId, signedOn, file });
  if (!p.success)
    return {
      ok: false as const,
      error: fr.signedReturns.sacem.signedOnMissing,
    };
  return run(
    projectId,
    (s) =>
      s.rpc("note_formality_signature", {
        p_signature_id: p.data.signatureId,
        p_signed_on: p.data.signedOn,
        p_file: p.data.file,
      }),
    fr.legalJourney.done.formality.signedOtherwise,
  );
}
