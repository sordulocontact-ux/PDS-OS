"use client";

import { IconPenWriting2 } from "nucleo-sharp-essential";

import { ContactLinkCard } from "@/components/portal/contact-link-card";
import { DialogButton } from "@/components/ui/dialog-button";
import { signedReturns } from "@/lib/i18n/fr/signed-returns";
import type { ContactLinkRow } from "@/lib/portal/contact-links";

import { SignedOtherwiseForm } from "./signed-otherwise-form";

const fr = { signedReturns };

const r = fr.signedReturns.sacem;

type Signer = {
  projectId: string;
  formalityId: string;
  signatureId: string;
  signer: string;
};

/** What a signer's line offers while the version waits for them: their
 * link, the rest in « ⋯ » with « A signé autrement ». */
export function SignerLink({
  projectTitle,
  row,
  canEdit,
  canEmail,
  ...signer
}: Signer & {
  projectTitle: string;
  row: ContactLinkRow;
  canEdit: boolean;
  canEmail: boolean;
}) {
  return (
    <ContactLinkCard
      inline
      projectId={signer.projectId}
      projectTitle={projectTitle}
      row={row}
      canEdit={canEdit}
      canEmail={canEmail}
      more={[
        {
          key: "otherwise",
          label: r.signedOtherwise,
          icon: IconPenWriting2,
          dialog: {
            title: r.signedOtherwise,
            body: (close) => <SignedOtherwiseForm {...signer} onDone={close} />,
          },
        },
      ]}
    />
  );
}

/** A signer without a page of their own (not in the Réseau): only « A signé
 * autrement ». */
export function SignedOtherwiseButton(signer: Signer) {
  return (
    <DialogButton label={r.signedOtherwise} title={r.signedOtherwise}>
      {(close) => <SignedOtherwiseForm {...signer} onDone={close} />}
    </DialogButton>
  );
}
