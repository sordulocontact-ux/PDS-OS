"use client";

import { ConfirmButton } from "@/components/ui/confirm-button";
import { signedReturns } from "@/lib/i18n/fr/signed-returns";
import { signFormalityForHouse } from "@/lib/legal/signed-returns/team-actions";

const fr = { signedReturns };

/** PDS Éditions' line, signed by the direction in PDS OS (JUR-03). */
export function HouseSignature({
  projectId,
  signatureId,
}: {
  projectId: string;
  signatureId: string;
}) {
  const r = fr.signedReturns.sacem;
  return (
    <ConfirmButton
      label={r.signHouse}
      title={r.signHouse}
      body={r.signHouseBody}
      confirmLabel={r.signHouse}
      pendingLabel={r.signingHouse}
      done={r.signedHouse}
      run={() => signFormalityForHouse(projectId, signatureId)}
    />
  );
}
