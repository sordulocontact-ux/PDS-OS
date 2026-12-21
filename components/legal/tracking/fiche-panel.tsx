"use client";

import Link from "next/link";
import type React from "react";
import { useState, useTransition } from "react";

import { FicheAnswers } from "@/components/legal/tracking/fiche-answers";
import { FicheCheck } from "@/components/legal/tracking/fiche-check";
import { FicheFrame } from "@/components/legal/tracking/fiche-frame";
import { FicheSend } from "@/components/legal/tracking/fiche-send";
import { AddToNetworkButton } from "@/components/network/add-to-network-button";
import { toast } from "@/components/ui/toast";
import { ToneCallout } from "@/components/ui/tone-callout";
import { routes } from "@/lib/auth/redirects";
import { legal } from "@/lib/i18n/fr/legal";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import { prepareLegalForm } from "@/lib/legal/forms/actions";
import type { FormRow } from "@/lib/legal/forms/queries";
import { missingLabels } from "@/lib/legal/forms/state";
import type { Tone } from "@/lib/ui/state-tones";
import { formatShortDay } from "@/lib/utils/day";
import { formatInstant } from "@/lib/utils/instant";

const fr = { legal, legalForms };

/**
 * One person's fiche in their démarche, as ONE card « Fiche de
 * renseignements » (`FicheFrame`, proto validé par Sacha le 17/12/2026):
 * to send, the e-mail PDS OS will send inside it (`MailCard bare`) or,
 * without an address, the link to create; once sent, the link's row in the
 * e-mail's place (`personLink`, bare); what the person filled in to check,
 * the complement asked; validated, folded, its answers behind the chevron.
 */
export function FichePanel({
  projectId,
  projectTitle = "",
  row,
  badge = null,
  personLink,
}: {
  projectId: string;
  // The e-mail's subject.
  projectTitle?: string;
  row: FormRow;
  // Its state, after the card's name (the board's badge).
  badge?: { tone: Tone; label: string } | null;
  // The person's page, THE link of the démarche (`PersonLink`, read on the
  // server): shown while the fiche is to send by hand or awaited.
  personLink?: React.ReactNode;
}) {
  const t = fr.legalForms.page;
  const p = fr.legal.panels.fiche;
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string>(t.emailed.body);

  // `send`: PDS OS e-mails it with the message; else only the link.
  const prepare = (send: boolean) =>
    startTransition(async () => {
      const result = await prepareLegalForm(projectId, row.key, {
        send,
        message,
      });
      if (!result.ok) return void toast.error(result.error);
      if (result.emailed === "sent")
        return void toast.success(t.emailed.sent(row.name));
      if (result.emailed === "failed") toast.warning(t.emailed.failed);
    });

  // A featured artist not in the Réseau yet: added there, linked to the
  // artist page, before any fiche.
  if (row.artistId)
    return (
      <FicheFrame badge={badge}>
        <AddToNetworkButton
          primary
          label={fr.legal.board.verbs.addToNetwork}
          action={{
            kind: "add_to_network",
            name: row.name,
            roles: ["artist"],
            links: [],
            artistId: row.artistId,
          }}
        />
      </FicheFrame>
    );

  if (row.namesakeId)
    return (
      <FicheFrame badge={badge}>
        <ToneCallout tone="warning">
          {t.namesake}{" "}
          <Link
            // Its credit is linked where it is kept: the title's credits in
            // the Catalogue (a collective has no État des lieux, 03/12/2026).
            href={
              row.masterIds[0]
                ? routes.masterCredits(row.masterIds[0])
                : routes.projectLegalStep(projectId, "inventory")
            }
            className="underline underline-offset-4"
          >
            {t.linkFirst}
          </Link>
        </ToneCallout>
      </FicheFrame>
    );

  // Created, to send by hand, or awaited: the link's row in the e-mail's
  // place (« Marquer la fiche comme envoyée » on it once it has a real
  // link, recette PDS MIC 3, 09); « Relancer » is its own, never a second
  // button above it (Sacha, 17/12/2026: « perdu »).
  if (row.state === "link_generated" || row.state === "sent")
    return <FicheFrame badge={badge}>{personLink}</FicheFrame>;

  if (
    row.state === "none" ||
    row.state === "expired" ||
    row.state === "revoked"
  )
    return (
      <FicheFrame badge={badge} flush>
        {row.revokedReason && (
          <ToneCallout tone="warning" className="mx-3.5 mt-3.5">
            {t.revokedWhy(row.revokedReason)}
          </ToneCallout>
        )}
        <FicheSend
          row={row}
          projectTitle={projectTitle}
          message={message}
          onMessage={setMessage}
          pending={pending}
          onSend={() => prepare(true)}
          onLinkOnly={() => prepare(false)}
        />
      </FicheFrame>
    );

  // A complement asked: the person answers on their link (JUR-06).
  if (row.state === "action_required" && row.complement)
    return (
      <FicheFrame badge={badge}>
        <ToneCallout tone="info">
          {p.waitingComplement(
            row.name,
            missingLabels(row.complement.fields),
            formatInstant(row.complement.at),
          )}
        </ToneCallout>
        {personLink}
        <FicheAnswers row={row} />
      </FicheFrame>
    );

  // Received, to check (JUR-06).
  if (row.state === "action_required" && row.submission)
    return (
      <FicheFrame badge={badge}>
        <FicheCheck
          projectId={projectId}
          row={{ ...row, submission: row.submission }}
        />
      </FicheFrame>
    );

  // Validated: « Validée le 17/12 », folded, its answers behind the
  // chevron (its data are on their contact of the Réseau).
  return (
    <FicheFrame
      folded
      badge={{
        tone: "success",
        label: row.since
          ? p.validatedOn(formatShortDay(row.since, { bare: true }))
          : p.complete,
      }}
    >
      <FicheAnswers row={row} />
    </FicheFrame>
  );
}
