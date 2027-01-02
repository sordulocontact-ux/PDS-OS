"use client";

import { IconCheck, IconPaperPlane2 } from "nucleo-sharp-essential";
import {
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";

import { FormMessage } from "@/components/auth/form-message";
import { IconBan } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { PersonLinkCard } from "@/components/ui/person-link-card";
import type { RowAction } from "@/components/ui/row-actions";
import { ReasonForm } from "@/components/ui/reason-form";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { contactLinks } from "@/lib/i18n/fr/contact-links";
import {
  issueContactLink,
  markContactLinkSent,
  remindContactLink,
  revokeContactLink,
  sendContactLink,
} from "@/lib/portal/contact-link-actions";
import type { ContactLinkRow } from "@/lib/portal/contact-links";
import { formatDay } from "@/lib/utils/day";
import { mailtoHref } from "@/lib/utils/mailto";

const fr = { contactLinks };

const t = fr.contactLinks;

const useOrigin = () =>
  useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );

/**
 * A person's page by project in a démarche of the Juridique, in the card of
 * the Master's link (`PersonLinkCard`, Sacha 06/11/2026: one link per
 * person, one pattern): « Relancer » by e-mail when PDS OS can (else a
 * ready e-mail), « Nouveau lien », and in « ⋯ » « Marquer comme envoyé »
 * and « Révoquer » with why. Read only for who does not manage the links.
 */
export function ContactLinkCard({
  projectId,
  projectTitle,
  row,
  canEdit,
  canEmail,
  lead,
  badge,
  tools,
  bare = false,
  open = false,
  inline = false,
  more = [],
  children,
}: {
  projectId: string;
  projectTitle: string;
  row: ContactLinkRow;
  canEdit: boolean;
  // PDS OS can e-mail this person (SMTP set, address in the Réseau).
  canEmail: boolean;
  // Before the link's validity, under the name (« Auteur »).
  lead?: string;
  badge?: ComponentProps<typeof PersonLinkCard>["badge"];
  // Gestures of the module on the link's row, before « ⋯ » (`PersonLinkCard`).
  tools?: ReactNode;
  // The link's row alone, in the card of what it carries (`PersonLinkCard`).
  bare?: boolean;
  // Open on arrival (`PersonLinkCard`).
  open?: boolean;
  // Its gestures alone, on a list's line (`PersonLinkCard`).
  inline?: boolean;
  // The module's own gestures, first in « ⋯ ».
  more?: RowAction[];
  // Under the link: what it carries (a signature of the SACEM bulletin).
  children?: ReactNode;
}) {
  const origin = useOrigin();
  const [revoking, setRevoking] = useState(false);
  const write = useWriteSubmit(() => undefined, t.reminded);
  const link = row.link;
  const url = link?.path && origin ? `${origin}${link.path}` : null;
  const revokeForm = (linkId: string, close: () => void) => (
    <ReasonForm
      label={t.revokeReason}
      hint={t.revokeDescription}
      submitLabel={t.revoke}
      doneMessage={t.revoked}
      run={(reason) => revokeContactLink(projectId, linkId, reason)}
      onDone={close}
    />
  );
  const state = !link
    ? "none"
    : link.openedAt
      ? "opened"
      : link.sentAt
        ? "sent"
        : "notSent";
  return (
    <PersonLinkCard
      name={row.name}
      line={
        [lead, link ? t.validUntil(formatDay(link.expiresAt)) : null]
          .filter(Boolean)
          .join(" · ") || null
      }
      badge={badge}
      tools={tools}
      bare={bare}
      open={open}
      inline={inline}
      state={state}
      url={url}
      pending={write.pending}
      // « Relancer » once it left; before, « Envoyer par e-mail » in « ⋯ »
      // (Sacha, 17/12/2026).
      onRemind={
        canEdit && canEmail && link?.sentAt
          ? () => write.run(() => remindContactLink(projectId, row.contactId))
          : undefined
      }
      remindHref={
        canEdit && !canEmail && url && link?.sentAt
          ? mailtoHref(
              row.email ?? "",
              t.email.remindSubject(projectTitle),
              `${t.email.remindBody}\n\n${url}`,
            )
          : null
      }
      onRenew={
        canEdit
          ? () =>
              write.run(
                () => issueContactLink(projectId, row.contactId, true),
                t.renewed,
              )
          : undefined
      }
      actions={
        canEdit && link
          ? [
              ...more,
              ...(!link.sentAt && canEmail
                ? [
                    {
                      key: "email",
                      label: t.sendEmail,
                      icon: IconPaperPlane2,
                      onSelect: () =>
                        write.run(
                          () => sendContactLink(projectId, row.contactId),
                          t.emailed,
                        ),
                    },
                  ]
                : []),
              ...(!link.sentAt
                ? [
                    {
                      key: "sent",
                      label: t.markSent,
                      icon: IconCheck,
                      onSelect: () =>
                        write.run(
                          () => markContactLinkSent(projectId, link.id),
                          t.marked,
                        ),
                    },
                  ]
                : []),
              {
                key: "revoke",
                label: t.revoke,
                icon: IconBan,
                // A line has no room for the reason: it is asked in a dialog.
                ...(inline
                  ? {
                      dialog: {
                        title: t.revokeTitle(row.name),
                        size: "compact" as const,
                        body: (close: () => void) => revokeForm(link.id, close),
                      },
                    }
                  : { onSelect: () => setRevoking(true) }),
              },
            ]
          : more
      }
      empty={
        inline ? (
          canEdit && (
            <Button
              variant="outline"
              size="sm"
              disabled={write.pending}
              onClick={() =>
                write.run(
                  () => issueContactLink(projectId, row.contactId),
                  t.created,
                )
              }
            >
              {t.create}
            </Button>
          )
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[color:var(--text-secondary)]">
              {t.noLink(row.name)}
            </span>
            {canEdit && (
              <Button
                size="sm"
                disabled={write.pending}
                onClick={() =>
                  write.run(
                    () => issueContactLink(projectId, row.contactId),
                    t.created,
                  )
                }
              >
                {t.create}
              </Button>
            )}
          </div>
        )
      }
    >
      {revoking && link && revokeForm(link.id, () => setRevoking(false))}
      <FormMessage kind="error">{write.error}</FormMessage>
      {children}
    </PersonLinkCard>
  );
}
