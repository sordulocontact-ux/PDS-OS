"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { DialogButton } from "@/components/ui/dialog-button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { addContactEmail } from "@/lib/network/contact-email-action";

const fr = { legalSplits };

type Props = {
  projectId: string;
  contactId: string;
  name: string;
  onAdded?: () => void;
};

/** « Ajouter son e-mail »: one field, written on the person's Réseau card,
 * without leaving the split. */
export function AddEmailButton(props: Props) {
  const t = fr.legalSplits.fix;
  return (
    <DialogButton label={t.addEmail} title={t.addEmailTitle} size="xs" compact>
      {(close) => <EmailForm {...props} close={close} />}
    </DialogButton>
  );
}

function EmailForm({
  projectId,
  contactId,
  name,
  onAdded,
  close,
}: Props & { close: () => void }) {
  const t = fr.legalSplits.fix;
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const { pending, error, run } = useWriteSubmit(() => {
    close();
    onAdded?.();
  }, t.emailAdded);
  const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (valid) run(() => addContactEmail({ projectId, contactId, email }));
      }}
    >
      <Field
        name="contactEmail"
        label={t.email(name)}
        type="email"
        required
        autoComplete="off"
        maxLength={320}
        autoFocus
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={tried && !valid ? t.errors.email : undefined}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.addEmailSubmit}
        onCancel={close}
      />
    </form>
  );
}
