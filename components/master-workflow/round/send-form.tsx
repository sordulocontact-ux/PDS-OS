"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { Button } from "@/components/ui/button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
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
 * added at the end), then « Envoyer à Karim Haddou ». Stems missing: the
 * written waiver is asked **after** « Envoyer », in a window (audit Master
 * du 04/12/2026, M-G8: a yellow banner and a required field shown before
 * any try).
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
  // Titles without stems: the waiver is needed.
  withoutStems: boolean;
  mail?: SendMail | null;
}) {
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState(mail?.defaultMessage ?? "");
  const [tried, setTried] = useState(false);
  const [asking, setAsking] = useState(false);
  const submit = useWriteSubmit(() => {
    setReason("");
    setAsking(false);
  }, done);
  const send = () =>
    submit.run(() =>
      sendRound(
        projectId,
        stage,
        mail ? message : "",
        withoutStems ? reason.trim() : null,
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
          if (withoutStems) {
            setTried(false);
            return setAsking(true);
          }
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
      <FormDialog
        open={asking}
        onOpenChange={setAsking}
        title={t.stems.title}
        description={t.stems.missing}
        closeLabel={fr.dialogs.close}
      >
        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            if (reason.trim()) send();
          }}
        >
          <TextareaField
            name={`stems-reason-${stage}`}
            label={t.stems.reason}
            required
            rows={3}
            maxLength={1000}
            value={reason}
            autoFocus
            error={tried && !reason.trim() ? t.stems.reasonError : undefined}
            onChange={(e) => setReason(e.target.value)}
          />
          <FormMessage kind="error">{submit.error}</FormMessage>
          <DialogFormActions
            pending={submit.pending}
            submitLabel={t.send.toWaiver(engineer)}
            onCancel={() => setAsking(false)}
          />
        </form>
      </FormDialog>
    </>
  );
}
