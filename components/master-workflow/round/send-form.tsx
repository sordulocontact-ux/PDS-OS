"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { MailCard } from "@/components/ui/mail-card";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterRound } from "@/lib/i18n/fr/master-round";
import { sendRound } from "@/lib/master-workflow/round-actions";

import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { dialogs, masterRound };

const t = fr.masterRound;

/** The e-mail before it leaves (proto « L'e-mail que PDS OS enverra »). */
export type SendMail = {
  // PDS OS sends it itself; otherwise the sending is declared after.
  sends: boolean;
  title: string;
  line: string;
  to: string;
  subject: string;
  defaultMessage: string;
  // « Ajouté automatiquement à la fin de l'e-mail : … » and its validity.
  added: string;
  open: string;
  validity: string;
};

/**
 * The sending gesture (proto): `mail`, the e-mail card (À, Objet, the
 * message written here — kept as the package's note — and the private link
 * added at the end), then « Envoyer à Karim Haddou ». Stems missing: a plain
 * confirmation **after** « Envoyer » (audit Master du 04/12/2026, M-G8;
 * nothing to write since the 02/01/2027).
 */
export function SendForm({
  projectId,
  stage,
  engineer,
  label,
  done,
  withoutStems,
  mail = null,
}: {
  projectId: string;
  stage: "mix" | "mastering";
  engineer: string;
  // « Envoyer à Karim Haddou », « Transmettre au mastering », « Renvoyer… ».
  label: string;
  done: string;
  // Titles without stems: the send is confirmed.
  withoutStems: boolean;
  mail?: SendMail | null;
}) {
  const [message, setMessage] = useState(mail?.defaultMessage ?? "");
  const [asking, setAsking] = useState(false);
  const submit = useWriteSubmit(() => {
    setAsking(false);
  }, done);
  const send = () =>
    submit.run(() =>
      sendRound(
        projectId,
        stage,
        mail ? message : "",
        // Not null: the send without stems is confirmed.
        withoutStems ? "" : null,
        done,
        Boolean(mail?.sends),
      ),
    );
  return (
    <>
      <form
        noValidate
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (withoutStems) return setAsking(true);
          send();
        }}
      >
        {mail && (
          <MailCard
            title={mail.title}
            line={mail.line}
            to={mail.to}
            toSource={t.email.toSource}
            subject={mail.subject}
            message={message}
            onMessage={setMessage}
            name={`mail-message-${stage}`}
            added={{
              intro: mail.added,
              open: t.email.openLabel,
              link: mail.open,
              validity: mail.validity,
            }}
          />
        )}
        <FormMessage kind="error">{submit.error}</FormMessage>
        <Button
          type="submit"
          className="self-start"
          disabled={submit.pending}
          aria-busy={submit.pending || undefined}
        >
          {submit.pending ? t.send.sending : label}
        </Button>
      </form>
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={t.stems.title}
        description={t.stems.missing}
        cancelLabel={fr.dialogs.cancel}
        closeLabel={fr.dialogs.close}
        confirmLabel={t.send.to(engineer)}
        pendingLabel={t.send.sending}
        pending={submit.pending}
        error={submit.error}
        onConfirm={send}
      />
    </>
  );
}
