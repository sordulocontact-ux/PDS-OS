"use client";

import Link from "next/link";
import {
  IconBookmark,
  IconCircleHalfDottedCheck,
  IconPaperclip,
  IconUser,
} from "nucleo-sharp-essential";
import { useState } from "react";

import { SacemForm } from "@/components/legal/confirmation/sacem-form";
import { Button } from "@/components/ui/button";
import {
  SheetBlock,
  SheetLine,
  SheetLines,
} from "@/components/ui/record-sheet";
import { StatusBadge } from "@/components/ui/status-badge";
import { routes } from "@/lib/auth/redirects";
import { legal } from "@/lib/i18n/fr/legal";
import { sacemKey } from "@/lib/legal/sacem-titles";
import type { TitleSynthesis } from "@/lib/legal/title-synthesis";
import { titleSacemTone } from "@/lib/ui/state-tones";

const fr = { legal };

/**
 * The title's SACEM in its side sheet (PDS MIC 3, 05): the decision and
 * whether it follows the project's rule, who declares it, its proof, then
 * the editorial role apart (its publishers). « Modifier » opens the
 * question under it, for this title only.
 */
export function TitleSacemBlock({
  projectId,
  title,
  canAct,
  startOpen,
}: {
  projectId: string;
  title: TitleSynthesis;
  canAct: boolean;
  startOpen: boolean;
}) {
  const t = fr.legal.titles;
  const s = t.sheet;
  const [open, setOpen] = useState(startOpen);
  const sacem = title.sacem;
  const key = sacemKey(sacem);
  const filed = sacem.filed;
  const proven = Boolean(filed?.proofFileId) || filed?.status === "confirmed";
  const publishers =
    title.publishers.names.length > 0
      ? title.publishers.names.join(", ")
      : title.publishers.none
        ? s.publishers.none
        : s.publishers.unknown;

  return (
    <SheetBlock
      title={s.sacem}
      aside={
        canAct && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? s.close : s.change}
          </Button>
        )
      }
    >
      {open ? (
        <SacemForm
          // A fresh form when the decision changed elsewhere.
          key={JSON.stringify(sacem)}
          projectId={projectId}
          masterId={title.masterId}
          title={title.title}
          sacem={sacem}
          onDone={() => setOpen(false)}
        />
      ) : (
        <SheetLines>
          <SheetLine icon={IconCircleHalfDottedCheck} label={s.decision}>
            <span className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={titleSacemTone[key]} size="sm">
                {t.sacem[key]}
              </StatusBadge>
              <span className="text-caption text-[color:var(--text-secondary)]">
                {sacem.inherited ? t.sacem.inherited : t.sacem.exception}
              </span>
            </span>
          </SheetLine>
          {sacem.declaration === "yes" && (
            <SheetLine icon={IconUser} label={s.who}>
              {sacem.handledBy === "third_party"
                ? (sacem.thirdParty ?? t.sacemForm.handlers.third_party)
                : t.sacemForm.handlers.pds}
            </SheetLine>
          )}
          {sacem.declaration === "yes" && (
            <SheetLine icon={IconPaperclip} label={s.proof}>
              {filed ? (
                <Link
                  href={routes.masterRights(title.masterId)}
                  className="underline-offset-2 hover:underline"
                >
                  {proven ? s.proofJoined : s.proofLink}
                </Link>
              ) : (
                <span className="text-[color:var(--text-secondary)]">
                  {s.proofMissing}
                </span>
              )}
            </SheetLine>
          )}
          <SheetLine icon={IconBookmark} label={s.publishing}>
            {publishers}
          </SheetLine>
        </SheetLines>
      )}
    </SheetBlock>
  );
}
