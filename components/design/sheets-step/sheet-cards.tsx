"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SheetFieldKey, SheetFieldView } from "@/lib/design/sheet-model";
import { designSteps } from "@/lib/i18n/fr/design-steps";

import { SheetFieldCard } from "./sheet-field-card";
import { SHEET_ICONS } from "./sheet-icons";
import { SheetSubtitlesLine } from "./sheet-subtitles-line";

const fr = { designSteps };

const t = fr.designSteps.sheets;

// The cards the reader always sees first (proto « Planche »): the idea and
// its tone wide, then the four short facts.
const WIDE: SheetFieldKey[] = ["concept", "intention"];
// Rare, behind « + Ajouter » while empty.
const EXTRA: SheetFieldKey[] = [
  "variants",
  "notes",
  "dependencies",
  "production_notes",
];

/**
 * The Fiche in cards (intention « Planche », audit du parcours Marketing,
 * 04/12/2026, lot 2): Concept and Intention et ton wide, Durée, Formats,
 * Livré avant le and Budget (or Format for a cover), Sous-titres as a
 * line, then the rare fields written so far; for whoever writes it,
 * « + Ajouter » opens one of the rare fields still empty. No grid
 * « libellé | valeur », no « Non renseigné ».
 */
export function SheetCards({
  projectId,
  sheetId,
  fields,
  editable,
}: {
  projectId: string;
  sheetId: string;
  fields: SheetFieldView[];
  editable: boolean;
}) {
  const [adding, setAdding] = useState<SheetFieldKey | null>(null);
  const card = (f: SheetFieldView, className?: string) => (
    <SheetFieldCard
      key={f.key}
      projectId={projectId}
      sheetId={sheetId}
      field={f}
      editable={editable}
      startOpen={adding === f.key}
      onClose={() => setAdding(null)}
      className={className}
    />
  );
  // An optional field empty is not shown (behind « + Ajouter »); the dashed
  // slot is for what is expected (PRINCIPES 3). Prefilled (the Brief
  // créatif's tone, the Brief de sortie's budget), it is a full card.
  const main = fields.filter(
    (f) =>
      !EXTRA.includes(f.key) &&
      f.key !== "subtitles" &&
      (f.required || f.text || adding === f.key),
  );
  const subtitles = fields.find((f) => f.key === "subtitles");
  const extras = fields.filter((f) => EXTRA.includes(f.key));
  const shownExtras = extras.filter((f) => f.text || adding === f.key);
  const addable = editable
    ? fields.filter(
        (f) =>
          !f.required && f.key !== "subtitles" && !f.text && adding !== f.key,
      )
    : [];
  return (
    <div className="flex flex-col gap-3">
      <div className="@container">
        <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-4">
          {main.map((f) =>
            card(f, WIDE.includes(f.key) ? "@md:col-span-1 @3xl:col-span-2" : undefined),
          )}
        </div>
      </div>
      {subtitles && (
        <SheetSubtitlesLine
          projectId={projectId}
          sheetId={sheetId}
          field={subtitles}
          editable={editable}
        />
      )}
      {shownExtras.length > 0 && (
        <div className="@container">
          <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
            {shownExtras.map((f) => card(f))}
          </div>
        </div>
      )}
      {addable.length > 0 && (
        <div className="pt-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={t.cards.addLabel}
                  className="border-dashed"
                />
              }
            >
              <IconPlus aria-hidden className="size-3.5" />
              {t.cards.add}
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {addable.map((f) => {
                const Icon = SHEET_ICONS[f.key];
                return (
                  <DropdownMenuItem key={f.key} onClick={() => setAdding(f.key)}>
                    <Icon aria-hidden />
                    {f.label}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
}
