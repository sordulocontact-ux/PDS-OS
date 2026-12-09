"use client";

import { IconEnvelopeOpen } from "nucleo-sharp-essential";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { MemoPdfLink } from "@/components/deals/deal-memo-doc";
import { DealMemoOtherForm } from "@/components/deals/deal-memo-other-form";
import { MEMO_MAIL_IDS, useMemoMail } from "@/components/deals/use-memo-mail";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { DialogButton } from "@/components/ui/dialog-button";
import { DocumentCard } from "@/components/ui/document-card";
import { FactRow, FactRows } from "@/components/ui/fact-row";
import { Label } from "@/components/ui/label";
import type { MemoMailDraft } from "@/lib/deals/memo-mail-draft";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { mail } from "@/lib/i18n/fr/mail";

const fr = { dealMemos, mail };
const t = fr.dealMemos.circuit;

const person = (p: { name: string; email: string }) =>
  p.name && p.name !== p.email ? `${p.name} · ${p.email}` : p.email;

/**
 * « Envoyer le deal memo à … » in « Maintenant », its sender's (proto
 * « Parcours d'un deal » v5, `mailBlock`; docs/VISION-UX.md rule 19): the
 * e-mail PDS OS sends from po@, written right here — « À » the deal's
 * contact (Réseau), « Cc » its negotiator, the memo's PDF joined (« Voir le
 * PDF »), the subject and the message to change, « Relance » « Chaque jour à
 * 10 h » ticked — then « Envoyer », or « Je l'ai envoyé autrement » (its
 * fiche). « À » is the known address, always editable, empty when none is
 * known (Sacha 02/12/2026); « Cc » is read again by the action. Sent to an
 * address the deal did not know: « Enregistrer … dans le deal ? » follows
 * (DealMemoKeepQuestion), for whoever manages the Réseau. No e-mail here:
 * only the other way. The same form in the direction's modal (« ⋯ ›
 * Envoyer »): `onDone` closes it.
 */
export function DealMemoMailForm({
  dealId,
  memoId,
  dealName,
  draft,
  pdf,
  counterpart,
  canNoteReply,
  canKeep,
  onDone,
}: {
  dealId: string;
  memoId: string;
  dealName: string;
  draft: MemoMailDraft;
  pdf: { href: string; name: string } | null;
  counterpart: string;
  canNoteReply: boolean;
  // The reader manages the Réseau: an address written may be kept.
  canKeep: boolean;
  // Sent, or sent otherwise (the modal closes).
  onDone?: () => void;
}) {
  const mail = useMemoMail({
    dealId,
    memoId,
    dealName,
    draft,
    canKeep,
    onDone,
  });
  const { values, set, missing, pending, error } = mail;

  const other = (
    <DialogButton
      label={t.other.button}
      variant={draft.canEmail ? "outline" : "default"}
      size="default"
      title={t.other.title}
    >
      {(close) => (
        <DealMemoOtherForm
          dealId={dealId}
          memoId={memoId}
          counterpart={counterpart}
          canNoteReply={canNoteReply}
          dealName={dealName}
          onDone={() => {
            close();
            onDone?.();
          }}
        />
      )}
    </DialogButton>
  );

  if (!draft.canEmail)
    return (
      <>
        <FormMessage kind="info">{fr.dealMemos.send.disabled}</FormMessage>
        <div className="flex flex-wrap gap-2">{other}</div>
      </>
    );

  return (
    <>
      <DocumentCard
        name={fr.mail.title}
        line={fr.mail.line}
        icon={IconEnvelopeOpen}
      >
        <div className="px-3.5 pt-3.5">
          <Field
            id={MEMO_MAIL_IDS.to}
            name="to"
            type="email"
            autoComplete="off"
            label={t.mail.to}
            required
            maxLength={320}
            value={values.email}
            onChange={(event) => set.email(event.target.value)}
            hint={mail.recipientHint}
            error={missing.to}
          />
        </div>
        <FactRows className="rounded-none border-0">
          {draft.cc && (
            <FactRow label={t.mail.cc} value={person(draft.cc)} source={null} />
          )}
          <FactRow
            label={t.mail.attachment}
            value={draft.attachment}
            source={null}
            side={pdf && <MemoPdfLink pdf={pdf} />}
          />
        </FactRows>
        <div className="flex flex-col gap-4 px-3.5 pt-1 pb-3.5">
          <Field
            id={MEMO_MAIL_IDS.subject}
            name="subject"
            label={t.mail.subject}
            required
            maxLength={300}
            value={values.subject}
            onChange={(event) => set.subject(event.target.value)}
            error={missing.subject}
          />
          <TextareaField
            id={MEMO_MAIL_IDS.message}
            name="message"
            label={t.mail.message}
            required
            rows={8}
            maxLength={4000}
            value={values.message}
            onChange={(event) => set.message(event.target.value)}
            error={missing.message}
          />
          <div className="flex flex-col gap-1.5">
            {/* Its title, as the fields' labels; the box says the rest. */}
            <Label aria-hidden>{t.mail.reminders}</Label>
            <CheckboxField
              name="reminders"
              label={t.mail.daily}
              checked={values.reminders}
              onChange={mail.setReminders}
            />
          </div>
        </div>
      </DocumentCard>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={mail.send}
        >
          {pending ? t.mail.sending : t.mail.send}
        </Button>
        {other}
      </div>
    </>
  );
}
