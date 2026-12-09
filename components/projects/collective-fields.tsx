"use client";

import { SinglePicker } from "@/components/catalog/single-picker";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { FieldFrame } from "@/components/ui/form-layout";
import { NameChip, NameChips } from "@/components/ui/name-chip";
import { artistSelections } from "@/lib/i18n/fr/artist-selections";
import { shell } from "@/lib/i18n/fr/shell";
import {
  selectionGuests,
  type SelectionOption,
} from "@/lib/projects/collective-rules";

const fr = { shell, artistSelections };

/**
 * « Projet collectif » in the project form (lot 5 of docs/pds-mic-plan.md):
 * the option, ticked or not. `locked`: the project is collective whatever
 * happens, shown ticked and disabled, still submitted, with why: made from
 * the holder's selection (`selection`), or a collective being edited
 * (`edit`). Same row as the other options with a sentence (the Meet link of
 * a call): `Checkbox` md, its label, its sentence under it.
 */
export function CollectiveOption({
  checked,
  onChange,
  locked = null,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  locked?: "selection" | "edit" | null;
}) {
  const t = fr.shell.newProject.collective;
  return (
    <>
      <CheckboxField
        name={locked ? undefined : "collective"}
        label={t.label}
        hint={
          locked === "selection"
            ? t.fromSelection
            : locked === "edit"
              ? t.kept
              : undefined
        }
        checked={checked}
        disabled={Boolean(locked)}
        onChange={onChange}
      />
      {/* A disabled box is not submitted: the value travels here. */}
      {locked && <input type="hidden" name="collective" value="on" />}
    </>
  );
}

/**
 * The selection of artists a collective copies (no live link): picked among
 * the selections (only the viewer's own when they convert as its holder),
 * then what it brings, said before creating: its artists but the main one
 * and those already placed on a son in the form (`placedIds`), each with a
 * title without a name and a proposed participation.
 */
export function CollectiveSelectionField({
  selections,
  selectedId,
  onSelect,
  mainArtistId,
  placedIds,
  required,
  error,
}: {
  selections: SelectionOption[];
  selectedId: string | null;
  onSelect: (selection: SelectionOption | null) => void;
  mainArtistId: string | null;
  placedIds?: ReadonlySet<string>;
  required: boolean;
  error?: string;
}) {
  const t = fr.shell.newProject.collective;
  const selected = selections.find((s) => s.id === selectedId) ?? null;
  const found = selected ? selectionGuests(selected, mainArtistId) : null;
  const preview = found && {
    ...found,
    guests: found.guests.filter((a) => !placedIds?.has(a.id)),
  };

  if (selections.length === 0)
    return (
      <FieldFrame label={t.selection}>
        <p className="text-xs text-muted-foreground">{t.noSelection}</p>
      </FieldFrame>
    );

  return (
    <div className="flex flex-col gap-1">
      <SinglePicker
        name="selectionId"
        legend={t.selection}
        required={required}
        options={selections.map((s) => ({
          id: s.id,
          label: s.name,
          detail: `${fr.artistSelections.artistCount(s.artists.length)} · ${fr.artistSelections.holder(s.holder.name)}`,
        }))}
        selectedId={selected?.id ?? null}
        onSelect={(id) => onSelect(selections.find((s) => s.id === id) ?? null)}
        searchLabel={t.selectionSearch}
        placeholder={t.selectionPlaceholder}
        noResultLabel={t.selectionNoResult}
        allSelectedLabel={t.selectionAllSelected}
        removeLabel={t.selectionRemove}
        error={error}
      />
      {preview &&
        (preview.guests.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            {preview.mainArtist
              ? t.mainInSelection(preview.mainArtist.name)
              : t.emptySelection}
          </p>
        ) : (
          <FieldFrame label={t.guests(preview.guests.length)} className="gap-2">
            <NameChips>
              {preview.guests.map((artist) => (
                <NameChip key={artist.id} name={artist.name} />
              ))}
            </NameChips>
            {preview.mainArtist && (
              <p className="text-xs text-muted-foreground">
                {t.mainInSelection(preview.mainArtist.name)}
              </p>
            )}
          </FieldFrame>
        ))}
    </div>
  );
}
