"use client";

import { IconPenWriting2, IconPlus } from "nucleo-sharp-essential";
import { useState } from "react";

import { StepSection } from "@/components/shell/journey/step-section";
import { Button } from "@/components/ui/button";
import { DialogButton } from "@/components/ui/dialog-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalClearance } from "@/lib/i18n/fr/legal-clearance";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import type { Dossier } from "@/lib/legal/formalities/dossier";
import type { TitleFormality } from "@/lib/legal/formalities/types";
import {
  WORK_KEYS,
  workLabel,
  workText,
} from "@/lib/legal/formalities/work-facts";

import { BorrowingForm } from "./borrowing-form";
import { DepDrShares, type DepDr } from "./dep-dr-field";
import { WorkControl } from "./work-control";
import { WorkFact, WorkGrid } from "./work-fact";

const fr = { legalBulletin, legalClearance, legalFormalities };

// Always read, filled or not; the others join once they say something.
const ALWAYS = ["title", "performers", "first_exploitation"];
const REQUIRED = ["title", "first_exploitation", "genre", "duration", "dep_dr"];

/**
 * « L'œuvre »: what the bulletin says of the title, read; a click on a value
 * opens its field in its place. What is optional and empty waits in
 * « Ajouter une information » (proto V2, Sacha 02/01/2027).
 */
export function WorkSection({
  d,
  hidden,
  borrowings,
}: {
  d: Dossier;
  // Being filled in « À compléter »: never twice.
  hidden: readonly string[];
  borrowings: TitleFormality["borrowings"];
}) {
  const t = fr.legalBulletin.work;
  const [open, setOpen] = useState<string | null>(null);
  const textOf = (key: string) => workText(key, d.value<unknown>(key, null));
  const mine = WORK_KEYS.filter((key) => !hidden.includes(key));
  const shown = mine.filter(
    (key) => ALWAYS.includes(key) || open === key || textOf(key),
  );
  const more = mine.filter((key) => !shown.includes(key) && d.editable(key));
  const signed = d.f.signatures.filter(
    (x) => x.status === "signed" && !x.superseded,
  ).length;
  return (
    <StepSection title={t.title}>
      <WorkGrid>
        {shown.map((key) => {
          const label = workLabel(key);
          const text = textOf(key);
          const depDr = d.value<DepDr>("dep_dr", {});
          const editing = open === key;
          return (
            <WorkFact
              key={key}
              label={label}
              info={
                key === "dep_dr"
                  ? fr.legalFormalities.sharing.info
                  : d.source(key)
              }
            >
              {editing ? (
                <WorkControl
                  d={d}
                  name={key}
                  hideLabel
                  required={REQUIRED.includes(key)}
                  onDone={() => setOpen(null)}
                />
              ) : d.editable(key) ? (
                <button
                  type="button"
                  aria-label={`${t.edit(label)}${text ? ` (${text})` : ""}`}
                  onClick={() => setOpen(key)}
                  className="group/value flex min-h-8 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-ring)]"
                >
                  <span className="min-w-0 break-words">{text || "—"}</span>
                  <IconPenWriting2
                    aria-hidden
                    className="size-3.5 shrink-0 text-[color:var(--text-tertiary)] transition-opacity group-hover/value:opacity-100 group-focus-visible/value:opacity-100 [@media(hover:hover)]:opacity-0"
                  />
                </button>
              ) : (
                text || "—"
              )}
              {key === "dep_dr" && !editing && depDr.choice && (
                <DepDrShares
                  shared={d.shared}
                  choice={depDr.choice}
                  rule={depDr.rule ?? null}
                />
              )}
            </WorkFact>
          );
        })}
        <WorkFact label={fr.legalFormalities.page.borrowings}>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="min-w-0 break-words">
              {borrowings.length === 0
                ? t.noBorrowing
                : borrowings
                    .map(
                      (b) =>
                        `« ${b.work} » · ${fr.legalClearance.statuses[b.status]}`,
                    )
                    .join(", ")}
            </span>
            {d.f.reopened.length === 0 && (
              <DialogButton
                compact
                label={fr.legalBulletin.borrowing.add}
                title={fr.legalBulletin.borrowing.title}
              >
                {(close) => (
                  <BorrowingForm
                    projectId={d.projectId}
                    masterId={d.masterId}
                    formalityId={d.f.id}
                    warning={fr.legalBulletin.borrowing.warning(signed)}
                    onDone={close}
                  />
                )}
              </DialogButton>
            )}
          </span>
        </WorkFact>
      </WorkGrid>
      {more.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button size="sm" variant="outline" className="mt-1 self-start" />
            }
          >
            <IconPlus aria-hidden />
            {t.add}
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {more.map((key) => (
              <DropdownMenuItem key={key} onClick={() => setOpen(key)}>
                {workLabel(key)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </StepSection>
  );
}
