"use client";

import {
  IconMsgs,
  IconNodes,
  IconPhone,
  IconSuitcase5,
} from "nucleo-sharp-essential";
import { useOptimistic } from "react";

import { FieldError } from "@/components/auth/form-message";
import type {
  BoardContext,
  BoardRow,
} from "@/components/projects/titles/board-rows";
import { ContactFields } from "@/components/projects/titles/contact-fields";
import {
  ContactStatePill,
  muted,
} from "@/components/projects/titles/recap-facts";
import { buttonVariants } from "@/components/ui/button";
import { EMPTY_CELL } from "@/components/ui/data-table";
import {
  SHEET_LINK,
  SheetBlock,
  SheetLine,
  SheetLines,
} from "@/components/ui/record-sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { ViewLink } from "@/components/ui/view-link";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import { setTitleParticipationStatus } from "@/lib/projects/participation-actions";
import {
  PARTICIPATION_STATUSES,
  type ParticipationStatus,
} from "@/lib/projects/participation-rules";
import type { RecapParticipation } from "@/lib/projects/recap-rules";
import { telHref, whatsappHref } from "@/lib/utils/phone";

const fr = { projectTitles };

type Props = { row: BoardRow & { participation: RecapParticipation } };

/** « Statut »: where the artist stands, in its menu for whoever writes the
 * title (saved at the choice, 01/01/2027), a dot and its word for the
 * others. */
export function StatusBlock({ row, ctx }: Props & { ctx: BoardContext }) {
  const { participation: p, title } = row;
  return (
    <SheetBlock title={fr.projectTitles.board.sheet.blocks.status}>
      {ctx.canManage && title.status !== "abandoned" ? (
        <StatusMenu projectId={ctx.projectId} participation={p} />
      ) : (
        <div className="flex">
          <ContactStatePill status={p.status} />
        </div>
      )}
    </SheetBlock>
  );
}

function StatusMenu({
  projectId,
  participation: p,
}: {
  projectId: string;
  participation: RecapParticipation;
}) {
  const t = fr.projectTitles.participations;
  const [status, show] = useOptimistic(p.status);
  const { error, run } = useWriteSubmit(undefined, t.status.done);
  const items = Object.fromEntries(
    PARTICIPATION_STATUSES.map((value) => [value, t.statuses[value]]),
  );
  return (
    <>
      <Select
        items={items}
        value={status}
        onValueChange={(next) => {
          const chosen = next as ParticipationStatus | null;
          if (!chosen || chosen === status) return;
          run(async () => {
            show(chosen);
            return setTitleParticipationStatus({
              projectId,
              participationId: p.id,
              status: chosen,
            });
          }, t.status.changed(t.statuses[chosen]));
        }}
      >
        <SelectTrigger
          aria-label={`${t.status.label} : ${p.artist.name}`}
          className="h-10 w-72 max-w-full"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PARTICIPATION_STATUSES.map((value) => (
            <SelectItem key={value} value={value}>
              {t.statuses[value]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError id={`status-${p.id}-error`}>{error ?? undefined}</FieldError>
    </>
  );
}

/** « Contact »: who to call for the artist, then « Appeler » and
 * « WhatsApp ». Chosen in the Réseau, its role and its number changed where
 * they are read (ContactFields) for whoever may; read by the others. Absent
 * with nothing to read nor do. */
export function ContactBlock({ row, ctx }: Props & { ctx: BoardContext }) {
  const s = fr.projectTitles.board.sheet;
  const c = fr.projectTitles.recap.contact;
  const { participation: p } = row;
  const contact = p.recap.contact;
  const abandoned = row.title.status === "abandoned";
  const canManage = ctx.canManage && !abandoned;
  const canEditPhone =
    ctx.canEditNetwork &&
    !abandoned &&
    Boolean(contact?.contactId) &&
    !contact?.hidden;
  if (!contact && !canManage) return null;
  const phone = contact && !contact.hidden ? contact.phone : null;
  const whatsapp = phone ? whatsappHref(phone) : null;
  return (
    <SheetBlock title={s.blocks.contact}>
      {canManage || canEditPhone ? (
        <ContactFields
          projectId={ctx.projectId}
          participationId={p.id}
          artist={p.artist.name}
          contact={contact}
          canManage={canManage}
          canEditPhone={canEditPhone}
          canEditNetwork={ctx.canEditNetwork}
        />
      ) : (
        contact && (
          <SheetLines>
            <SheetLine icon={IconSuitcase5} label={s.lines.role}>
              {contact.role ?? c.label}
            </SheetLine>
            <SheetLine icon={IconNodes} label={s.lines.name}>
              <ViewLink href={contact.href} className={SHEET_LINK}>
                {contact.name}
              </ViewLink>
            </SheetLine>
            <SheetLine icon={IconPhone} label={s.lines.phone}>
              {contact.hidden ? (
                <span className={muted}>{c.hidden}</span>
              ) : phone ? (
                <a href={telHref(phone)} className={SHEET_LINK}>
                  {phone}
                </a>
              ) : (
                <span className={muted}>{EMPTY_CELL}</span>
              )}
            </SheetLine>
          </SheetLines>
        )
      )}
      {contact && (phone || canManage) && (
        <div className="flex flex-wrap gap-2">
          {phone && (
            <a
              href={telHref(phone)}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <IconPhone aria-hidden data-icon="inline-start" />
              {s.call}
            </a>
          )}
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <IconMsgs aria-hidden data-icon="inline-start" />
              {s.whatsapp}
            </a>
          )}
          {/* Its name is a selector here: the way to its own page. */}
          {canManage && (
            <ViewLink
              href={contact.href}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <IconNodes aria-hidden data-icon="inline-start" />
              {contact.contactId ? s.openContact : s.openArtist}
            </ViewLink>
          )}
        </div>
      )}
    </SheetBlock>
  );
}
