"use client";

import { Button } from "@/components/ui/button";
import { MailCard } from "@/components/ui/mail-card";
import { ToneCallout } from "@/components/ui/tone-callout";
import { legal } from "@/lib/i18n/fr/legal";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import type { FormRow } from "@/lib/legal/forms/queries";

const fr = { legal, legalForms };

/**
 * Sending a person's fiche, inside its card (`FicheFrame`, proto validé le
 * 17/12/2026): with an address in the Réseau, the e-mail PDS OS will send
 * (`MailCard bare`), « Copier le lien plutôt » then « Envoyer la fiche à … »
 * (the principal on the right, last); without one, why (the fiche is what
 * collects it) and « Créer le lien de la fiche ».
 */
export function FicheSend({
  row,
  projectTitle,
  message,
  onMessage,
  pending,
  onSend,
  onLinkOnly,
}: {
  row: FormRow;
  projectTitle: string;
  message: string;
  onMessage: (message: string) => void;
  pending: boolean;
  onSend: () => void;
  onLinkOnly: () => void;
}) {
  const p = fr.legal.panels.fiche;
  const t = fr.legalForms.page.emailed;
  if (!row.canEmail || !row.email)
    return (
      <div className="flex flex-col gap-3 p-3.5">
        <ToneCallout tone="info">{p.noAddress(row.name)}</ToneCallout>
        <Button
          className="self-start"
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={onLinkOnly}
        >
          {p.createLink}
        </Button>
      </div>
    );
  return (
    <>
      <MailCard
        to={`${row.name} <${row.email}>`}
        subject={t.subject(projectTitle)}
        message={message}
        onMessage={onMessage}
        name={`fiche-message-${row.key}`}
        added={{ open: t.open }}
        bare
      />
      <div className="flex flex-wrap justify-end gap-2 px-3.5 pb-3.5">
        <Button variant="outline" disabled={pending} onClick={onLinkOnly}>
          {p.linkInstead}
        </Button>
        <Button
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={onSend}
        >
          {pending ? p.sending : p.send(row.name)}
        </Button>
      </div>
    </>
  );
}
