"use client";

import { useEffect, useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { ContactListPreview } from "@/components/network/lists/contact-list-preview";
import {
  ContactListRecipients,
  type ContactRow,
} from "@/components/network/lists/contact-list-recipients";
import { ContactListUnreachable } from "@/components/network/lists/contact-list-unreachable";
import { Button } from "@/components/ui/button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import {
  CONTACT_LIST_MAX,
  CONTACT_MESSAGE_MAX,
  CONTACT_SUBJECT_MAX,
  defaultVia,
  targetOf,
  type ContactRecipient,
  type ContactTarget,
} from "@/lib/network/list-contact";
import { contactNetworkList } from "@/lib/network/list-contact-actions";

const fr = { networkLists, dialogs };

const SUBJECT_ID = "contact-list-subject";
const MESSAGE_ID = "contact-list-message";

function ContactForm({
  listId,
  recipients,
  signature,
  onClose,
}: {
  listId: string;
  recipients: ContactRecipient[];
  signature: string;
  onClose: () => void;
}) {
  const t = fr.networkLists.contact;
  // Who is still in the window: by e-mail (`via`), or without an address.
  const [people, setPeople] = useState(() =>
    recipients.map((recipient) => ({ recipient, via: defaultVia(recipient) })),
  );
  const [subject, setSubject] = useState<string>(t.defaultSubject);
  const [message, setMessage] = useState<string>(t.defaultMessage);
  const [tried, setTried] = useState(false);
  const { pending, error, setError, run } = useWriteSubmit(onClose, "");

  const rows: ContactRow[] = people.flatMap((p) =>
    p.via ? [{ recipient: p.recipient, via: p.via }] : [],
  );
  const unreachable = people.flatMap((p) => (p.via ? [] : [p.recipient]));
  const targets = rows.flatMap((r) => {
    const target = targetOf(r.recipient, r.via);
    return target ? [{ contactId: r.recipient.contactId, target }] : [];
  });
  // One e-mail per address (two artists, one manager: one e-mail).
  const mails = new Set(targets.map((x) => x.target.email)).size;
  const subjectError = !subject.trim() ? t.subjectMissing : undefined;
  const messageError = !message.trim() ? t.messageMissing : undefined;
  const missing = [subjectError, messageError].filter(Boolean).length;

  const leave = (contactId: string) =>
    setPeople((current) =>
      current.filter((p) => p.recipient.contactId !== contactId),
    );
  // The last one removed or marked: nothing left to write.
  const empty = people.length === 0;
  useEffect(() => {
    if (empty) onClose();
  }, [empty, onClose]);

  if (rows.length === 0)
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">{t.nobodyByMail}</p>
        {unreachable.length > 0 && (
          <ContactListUnreachable
            listId={listId}
            recipients={unreachable}
            onMarked={leave}
          />
        )}
        <div>
          <Button type="button" variant="outline" size="lg" onClick={onClose}>
            {fr.dialogs.close}
          </Button>
        </div>
      </div>
    );

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (missing > 0)
          return void document
            .getElementById(subjectError ? SUBJECT_ID : MESSAGE_ID)
            ?.focus();
        if (rows.length > CONTACT_LIST_MAX)
          return setError(t.errors.tooMany(CONTACT_LIST_MAX));
        run(() =>
          contactNetworkList({
            listId,
            recipients: rows.map((r) => ({
              contactId: r.recipient.contactId,
              via: r.via,
            })),
            subject,
            message,
          }),
        );
      }}
    >
      <ContactListRecipients
        rows={rows}
        onVia={(contactId, via) =>
          setPeople((current) =>
            current.map((p) =>
              p.recipient.contactId === contactId ? { ...p, via } : p,
            ),
          )
        }
        onRemove={leave}
      />
      <Field
        id={SUBJECT_ID}
        name="subject"
        label={t.subject}
        required
        maxLength={CONTACT_SUBJECT_MAX}
        autoComplete="off"
        value={subject}
        onChange={(event) => setSubject(event.currentTarget.value)}
        error={tried ? subjectError : undefined}
      />
      <TextareaField
        id={MESSAGE_ID}
        name="message"
        label={t.message}
        required
        rows={7}
        maxLength={CONTACT_MESSAGE_MAX}
        value={message}
        onChange={(event) => setMessage(event.currentTarget.value)}
        error={tried ? messageError : undefined}
      />
      <ContactListPreview
        targets={targets}
        subject={subject}
        message={message}
        signature={signature}
      />
      {unreachable.length > 0 && (
        <ContactListUnreachable
          listId={listId}
          recipients={unreachable}
          onMarked={leave}
        />
      )}
      {tried && missing > 0 && (
        <FormMessage kind="error">{t.missing(missing)}</FormMessage>
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={mails > 1 ? t.sendCount(mails) : t.send}
        pendingLabel={t.sending}
        onCancel={onClose}
      />
    </form>
  );
}

// « Écrire à 3 personnes », « Écrire à Yanis Belkacem », « Contacter ».
function titleOf(recipients: ContactRecipient[]): string {
  const targets = recipients.flatMap((r): ContactTarget[] => {
    const via = defaultVia(r);
    const target = via ? targetOf(r, via) : null;
    return target ? [target] : [];
  });
  return fr.networkLists.contact.title(
    targets.length,
    targets[0]?.name ?? null,
  );
}

/**
 * « Contacter » from a list (ticket « Réseau en dossiers », decision 7):
 * « À » (each person, or her manager), « Objet » *, « Message » * starting
 * with « Bonjour {prénom}, », the e-mail as one of them reads it, and the
 * people no e-mail can reach with « Marquer « Contacté » ». The server
 * reads the addresses again and sends one e-mail per person.
 */
export function ContactListDialog({
  open,
  onOpenChange,
  listId,
  recipients,
  signature,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listId: string;
  recipients: ContactRecipient[];
  signature: string;
}) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={titleOf(recipients)}
      closeLabel={fr.dialogs.close}
      size="medium"
    >
      <ContactForm
        listId={listId}
        recipients={recipients}
        signature={signature}
        onClose={() => onOpenChange(false)}
      />
    </FormDialog>
  );
}
