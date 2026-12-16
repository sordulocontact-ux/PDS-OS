"use client";

import { useState, useTransition, type FormEvent } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import {
  clearKeepRecipient,
  useMemoKeepQuestion,
  type KeepQuestion,
} from "@/components/deals/use-memo-keep-question";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { toast } from "@/components/ui/toast";
import { nameFromAddress } from "@/lib/deals/memo-mail-recipient";
import { keepMemoRecipient } from "@/lib/deals/memo-recipient-actions";
import { dealMemos } from "@/lib/i18n/fr/deal-memos";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { dealMemos, dialogs };
const t = fr.dealMemos.circuit.mail.keep;

function KeepForm({ question }: { question: KeepQuestion }) {
  const [name, setName] = useState(() => nameFromAddress(question.email));
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const creates = question.contact === null;
  const nameMissing = creates && tried && !name.trim();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTried(true);
    if (creates && !name.trim()) {
      document.getElementById("memo-keep-name")?.focus();
      return;
    }
    setError(null);
    // Its own toast only: the banner of the sending stays where it is.
    startTransition(async () => {
      const result = await keepMemoRecipient({
        dealId: question.dealId,
        email: question.email,
        name: creates ? name : undefined,
      });
      if (!result.ok) return setError(result.error);
      if (result.done) toast.success(`${result.done}.`);
      clearKeepRecipient();
    });
  }

  return (
    <form noValidate className="flex flex-col gap-5" onSubmit={submit}>
      {creates && (
        <Field
          id="memo-keep-name"
          name="name"
          label={t.name}
          required
          maxLength={200}
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={nameMissing ? t.nameMissing : undefined}
        />
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.submit}
        pendingLabel={t.pending}
        cancelLabel={t.decline}
        onCancel={clearKeepRecipient}
      />
    </form>
  );
}

/**
 * « Enregistrer <adresse> dans le deal ? » (Sacha 02/12/2026), once the
 * memo left for an address the deal did not know: « Enregistrer » makes it
 * its contact's in the Réseau (a new contact, named, added to the deal when
 * there is none), « Non merci » keeps nothing. Never saved silently.
 */
export function DealMemoKeepQuestion({ dealId }: { dealId: string }) {
  const question = useMemoKeepQuestion(dealId);
  return (
    <FormDialog
      size="compact"
      open={question !== null}
      onOpenChange={(open) => {
        if (!open) clearKeepRecipient();
      }}
      title={question ? t.title(question.email) : ""}
      description={
        question
          ? question.contact
            ? t.update(question.contact)
            : t.create
          : undefined
      }
      closeLabel={fr.dialogs.close}
    >
      {question && <KeepForm key={question.email} question={question} />}
    </FormDialog>
  );
}
