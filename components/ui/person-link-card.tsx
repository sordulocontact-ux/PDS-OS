"use client";

import {
  IconArrowDottedRotateAnticlockwise,
  IconBell,
  IconLink,
} from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { Button, buttonVariants, ButtonRoll } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DocumentCard } from "@/components/ui/document-card";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { StatusBadge } from "@/components/ui/status-badge";
import { personLink } from "@/lib/i18n/fr/person-link";
import type { Tone } from "@/lib/ui/state-tones";
import { cn } from "@/lib/utils";

const fr = { personLink };

const t = fr.personLink;

export type PersonLinkState = "none" | "notSent" | "sent" | "opened";

const TONE = {
  none: "neutral",
  notSent: "warning",
  sent: "info",
  opened: "success",
} as const;

/** « pds-os.app/c/k7h2m9… »: the copy button gives it whole. */
const shortOf = (url: string) => {
  try {
    const u = new URL(url);
    return `${u.host}${u.pathname.slice(0, 9)}…`;
  } catch {
    return url;
  }
};

/**
 * THE card of a person's private link (Figma 378-6581, the Master's « Lien
 * de Karim Haddou », Sacha 06/11/2026: one pattern in the whole app): a
 * document headed by the link's name, its dates under it and where it
 * stands (pill); the address shortened with its copy button, « Relancer »
 * (an e-mail PDS OS sends, or a ready one), « Nouveau lien », and the rest
 * in « ⋯ » (« Marquer comme envoyé », « Révoquer »…). No server action
 * here: each module gives its gestures (Master: `LinkPanel`; Juridique:
 * `ContactLinkCard`). `empty` while there is no link; `children` under it
 * (a reason to give, an error, what the link carries); `badge` in place of
 * the link's state when the card says something else first (a signer of the
 * SACEM bulletin: « En attente », « Signé »). `bare`: the link's row alone,
 * in the card of what it carries (a person's Fiche de renseignements in
 * « Accords », where it takes the e-mail's place once sent, Sacha 17/12/2026).
 * `inline`: on the line of a list that says the person and their state
 * already (the SACEM bulletin's signers, Sacha 02/01/2027) — « Copier le
 * lien » (or `empty`), every other gesture in « ⋯ ».
 */
export function PersonLinkCard({
  name,
  line,
  state,
  url,
  pending = false,
  onRemind,
  remindHref,
  onRenew,
  actions = [],
  tools,
  empty,
  badge,
  bare = false,
  open = false,
  inline = false,
  children,
}: {
  name: string;
  // Under the name: until when the link (and what it opens) is valid.
  line?: string | null;
  state: PersonLinkState;
  // The address, for the owner and the direction only.
  url: string | null;
  pending?: boolean;
  // PDS OS e-mails the reminder; else `remindHref`, a ready e-mail.
  onRemind?: () => void;
  remindHref?: string | null;
  onRenew?: () => void;
  // In « ⋯ ».
  actions?: RowAction[];
  // A module's own gestures on its link, rendered by it (Production's
  // « Nouveau lien » and « Révoquer »), before « ⋯ ».
  tools?: ReactNode;
  // No link yet: what to say and the button that creates it.
  empty?: ReactNode;
  badge?: { tone: Tone; label: string };
  bare?: boolean;
  // Open on arrival though there is a link: the page waits for it (the
  // « Montage »'s editor).
  open?: boolean;
  // Its gestures alone, on a list's line.
  inline?: boolean;
  children?: ReactNode;
}) {
  const hasLink = state !== "none";
  if (inline)
    return (
      <span className="flex min-w-0 flex-wrap items-center justify-end gap-1.5">
        {!hasLink
          ? empty
          : url && (
              <CopyButton
                value={url}
                label={t.copy}
                copiedLabel={t.copied}
                size="sm"
              />
            )}
        {tools}
        <RowActions
          label={t.more(name)}
          actions={[
            ...(onRemind
              ? [
                  {
                    key: "remind",
                    label: t.remind,
                    icon: IconBell,
                    onSelect: onRemind,
                  },
                ]
              : remindHref
                ? [
                    {
                      key: "remind",
                      label: t.remind,
                      icon: IconBell,
                      href: remindHref,
                    },
                  ]
                : []),
            ...(hasLink && onRenew
              ? [
                  {
                    key: "renew",
                    label: t.renew,
                    icon: IconArrowDottedRotateAnticlockwise,
                    onSelect: onRenew,
                  },
                ]
              : []),
            ...actions,
          ]}
        />
        {children}
      </span>
    );
  // Bare, the card it sits in gives the padding.
  const body = (
      <div className={cn("flex flex-col gap-3", !bare && "p-3.5")}>
        {hasLink ? (
          <div className="flex flex-wrap items-center gap-2">
            {url && (
              <span className="flex min-w-0 items-center gap-2 rounded-full bg-[var(--surface-soft)] py-1 pr-1 pl-4">
                <code
                  className="min-w-0 truncate font-mono text-[length:var(--type-body-sm)]"
                  title={url}
                >
                  {shortOf(url)}
                </code>
                <CopyButton
                  value={url}
                  label=""
                  ariaLabel={t.copy}
                  copiedLabel={t.copied}
                  variant="ghost"
                  size="icon-xs"
                  className="rounded-full"
                />
              </span>
            )}
            <span className="ml-auto flex flex-wrap items-center gap-1">
              {/* « Relancer » in outline, « Nouveau lien » beside it as text:
                  never a row of text buttons alone, each with its icon
                  (Sacha, 17/12/2026). */}
              {onRemind ? (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pending}
                  onClick={onRemind}
                >
                  <IconBell aria-hidden />
                  {t.remind}
                </Button>
              ) : (
                remindHref && (
                  <a
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                    href={remindHref}
                  >
                    <IconBell aria-hidden />
                    <ButtonRoll>{t.remind}</ButtonRoll>
                  </a>
                )
              )}
              {onRenew && (
                <Button
                  variant="ghost"
                  size="sm"
                  title={t.renewHint}
                  disabled={pending}
                  onClick={onRenew}
                >
                  <IconArrowDottedRotateAnticlockwise aria-hidden />
                  {t.renew}
                </Button>
              )}
              {tools}
              <RowActions label={t.more(name)} actions={actions} />
            </span>
          </div>
        ) : (
          empty
        )}
        {children}
      </div>
  );
  if (bare) return body;
  return (
    <DocumentCard
      name={t.title(name)}
      line={line ?? undefined}
      icon={IconLink}
      // Folded from the chevron after its pill, and folded on arrival
      // (Sacha, 10/11/2026): its pill says where it stands. Open while there
      // is no link yet, « Créer le lien » being the gesture to make.
      collapsible
      defaultOpen={open || !hasLink}
      action={
        <StatusBadge tone={badge?.tone ?? TONE[state]}>
          {badge?.label ?? t.states[state]}
        </StatusBadge>
      }
    >
      {body}
    </DocumentCard>
  );
}
