"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useEffect, useState } from "react";

import { goToField } from "@/components/shell/journey/go-to-field";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Rows } from "@/components/ui/rows";
import type { SheetFieldKey, SheetFieldView } from "@/lib/design/sheet-model";
import { designSteps } from "@/lib/i18n/fr/design-steps";

import { sheetFieldId } from "./sheet-errors";
import { SheetFormRow } from "./sheet-form-row";
import { SHEET_ICONS } from "./sheet-icons";

const fr = { designSteps };

const t = fr.designSteps.sheets;

/**
 * The Fiche to write, every control already in sight (Sacha, 31/12/2026,
 * proto « Écrire la fiche », after « des sélecteurs directement apparents »
 * for the Brief du Master): one row per field its format needs, the optional
 * ones once they hold something, each saved as it is filled. No card to open,
 * no « Enregistrer » per field: « Envoyer » is the only button. « + Ajouter »
 * brings one of the optional fields still empty; when a single one is left,
 * the button names it (« Ajouter un budget »).
 */
export function SheetForm({
  projectId,
  sheetId,
  fields,
  deliveryLimit,
  publishDay,
}: {
  projectId: string;
  sheetId: string;
  fields: SheetFieldView[];
  deliveryLimit: string | null;
  publishDay: string | null;
}) {
  const [added, setAdded] = useState<SheetFieldKey[]>([]);
  const last = added.at(-1);
  // Once the menu has closed and given the focus back.
  useEffect(() => {
    if (!last) return;
    const timer = setTimeout(() => goToField(sheetFieldId(sheetId, last)), 60);
    return () => clearTimeout(timer);
  }, [last, sheetId]);
  const shown = fields.filter(
    (f) => f.required || f.text || added.includes(f.key),
  );
  const addable = fields.filter((f) => !shown.includes(f));
  const add = (key: SheetFieldKey) => setAdded((keys) => [...keys, key]);
  const only = addable.length === 1 ? addable[0] : null;
  const addClass = "self-start border-dashed";
  return (
    <div className="flex flex-col gap-4">
      <Rows>
        {shown.map((f) => (
          <SheetFormRow
            key={f.key}
            projectId={projectId}
            sheetId={sheetId}
            field={f}
            deliveryLimit={deliveryLimit}
            publishDay={publishDay}
            onRemove={
              f.required || f.proposal
                ? undefined
                : () => setAdded((keys) => keys.filter((k) => k !== f.key))
            }
          />
        ))}
      </Rows>
      {only && (
        <Button
          variant="outline"
          size="sm"
          className={addClass}
          onClick={() => add(only.key)}
        >
          <IconPlus aria-hidden className="size-3.5" />
          {t.cards.addOne[only.key] ?? t.cards.add}
        </Button>
      )}
      {addable.length > 1 && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                size="sm"
                aria-label={t.cards.addLabel}
                className={addClass}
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
                <DropdownMenuItem key={f.key} onClick={() => add(f.key)}>
                  <Icon aria-hidden />
                  {f.label}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
