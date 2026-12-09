"use client";

import { ContractProofSlot } from "@/components/legal/clearance/contract-proof-slot";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { ToneCallout } from "@/components/ui/tone-callout";
import type { ContractProof } from "@/lib/contracts/proof";
import { signedReturns } from "@/lib/i18n/fr/signed-returns";

const fr = { signedReturns };

const t = fr.signedReturns.team;

/**
 * PDS signs after the person (Ibé, 07/11/2026): once their signed copy is
 * back, the direction signs that PDF in turn for PDS with its usual tool
 * and drops it here (« pds_signed », the copy signed by both parties): the
 * drop signs for PDS. Anyone else waits, said in the Master's
 * blue. The database refuses the countersignature without it
 * (20261107200101).
 */
export function PdsSignStep({
  contractId,
  organizationId,
  proof,
  canSign,
  direction,
  pending,
  error,
  onSign,
  extra,
}: {
  contractId: string;
  organizationId: string | null;
  proof: ContractProof | null;
  // The direction (permission `validate`).
  canSign: boolean;
  // « Claire Morel », else « la direction ».
  direction: string;
  pending: boolean;
  error?: string | null;
  onSign: () => void;
  // Whose signed copy PDS signs in turn (said by the card around it).
  person?: string;
  // Another way out beside the gesture (« Je l'ai remis autrement »…).
  extra?: React.ReactNode;
}) {
  if (!canSign)
    return (
      <div className="flex flex-col gap-3">
        <ToneCallout tone="info">
          {t.awaitingCountersign(direction)}
        </ToneCallout>
        {extra && <div className="flex flex-wrap gap-2">{extra}</div>}
      </div>
    );
  // One gesture (audit du Juridique du 04/12/2026, G9): dropping the PDF
  // signed by both parties is PDS's signature — the drop (« pds_signed »)
  // then the countersignature, which the database still refuses without
  // it (20261107200101). A copy dropped before, not countersigned yet,
  // keeps its button.
  return (
    <div className="flex flex-col gap-3">
      {organizationId && (
        <ContractProofSlot
          organizationId={organizationId}
          contractId={contractId}
          category="pds_signed"
          label={t.pdsFile}
          hint={t.pdsFileHint}
          present={Boolean(proof?.pdsSigned)}
          onUploaded={onSign}
        />
      )}
      <FormMessage kind="error">{error ?? null}</FormMessage>
      {(proof?.pdsSigned || extra) && (
        <div className="flex flex-wrap gap-2">
          {proof?.pdsSigned && (
            <Button
              disabled={pending}
              aria-busy={pending || undefined}
              onClick={onSign}
            >
              {pending ? t.countersigning : t.countersign}
            </Button>
          )}
          {extra}
        </div>
      )}
    </div>
  );
}
