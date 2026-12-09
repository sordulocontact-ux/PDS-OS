"use client";

import { useMemo, useState } from "react";

import { CreateMasterForm } from "@/components/catalog/create-master-form";
import { SearchPicker } from "@/components/catalog/search-picker";
import { NameChip, NameChips } from "@/components/ui/name-chip";
import { FieldFrame } from "@/components/ui/form-layout";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  masterLabel,
  type ArtistOption,
  type MasterOption,
} from "@/lib/catalog/types";
import { catalog } from "@/lib/i18n/fr/catalog";
import { shell } from "@/lib/i18n/fr/shell";

const fr = { shell, catalog };

// Masters of a project: search, add several (up to `max`: one for a single),
// remove. The chosen ones are pills with their ✕ just under the search, as
// the guests of a collective, never covered by its list (SearchPicker
// `chosen`). Submitted as one JSON field `masterIds`, in the order chosen.
// "Créer un master" opens step B in a modal and links the new master on
// return; the project form keeps its input, the search is emptied (test of
// 03/12/2026: it offered « Créer le titre « X » » again). `mainArtist`: the
// project's artist, credited « main » in that modal (never asked twice).
// `renderChosen`: what shows the titles chosen instead of their pills (a
// collective's son cards, each with its guests), under the search.
export function MasterPicker({
  masters,
  artists,
  defaultSelectedIds,
  label = fr.shell.newProject.fields.masters,
  max,
  hint,
  error,
  required = false,
  onSelectionChange,
  mainArtist = null,
  renderChosen,
}: {
  masters: MasterOption[];
  artists: ArtistOption[];
  defaultSelectedIds: string[];
  label?: string;
  // Once reached, the search goes: a master is removed before another.
  max?: number;
  hint?: string;
  error?: string;
  // Shows the « * » after the legend (docs/DESIGN.md § 4).
  required?: boolean;
  // Told of each change of the titles chosen (the project's name follows a
  // single title).
  onSelectionChange?: (selected: MasterOption[]) => void;
  mainArtist?: ArtistOption | null;
  renderChosen?: (
    selected: MasterOption[],
    remove: (id: string) => void,
  ) => React.ReactNode;
}) {
  const t = fr.catalog.masterPicker;
  const [created, setCreated] = useState<MasterOption[]>([]);
  const [createdArtists, setCreatedArtists] = useState<ArtistOption[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>(defaultSelectedIds);
  const [dialogOpen, setDialogOpen] = useState(false);
  // What was typed in the search: the new title's name (UX test of
  // 09/10/2026, « nom tapé non repris dans « Créer un titre » »).
  const [typed, setTyped] = useState("");

  const options = useMemo(() => {
    const known = new Set(masters.map((m) => m.id));
    return [...masters, ...created.filter((m) => !known.has(m.id))];
  }, [masters, created]);
  const byId = useMemo(() => new Map(options.map((m) => [m.id, m])), [options]);
  const selected = selectedIds.flatMap((id) => byId.get(id) ?? []);
  const excluded = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allArtists = useMemo(() => {
    const known = new Set(artists.map((a) => a.id));
    return [...artists, ...createdArtists.filter((a) => !known.has(a.id))];
  }, [artists, createdArtists]);

  const select = (next: string[], known = byId) => {
    setSelectedIds(next);
    onSelectionChange?.(next.flatMap((id) => known.get(id) ?? []));
  };
  const add = (id: string, known = byId) => {
    if (!selectedIds.includes(id)) select([...selectedIds, id], known);
  };

  const remove = (id: string) =>
    select(selectedIds.filter((other) => other !== id));
  const pills = renderChosen ? (
    renderChosen(selected, remove)
  ) : selected.length > 0 ? (
    <ul aria-label={t.linked}>
      <NameChips>
        {selected.map((master) => (
          <li key={master.id} className="contents">
            <NameChip
              name={masterLabel(master)}
              onRemove={() => remove(master.id)}
              removeLabel={t.remove(masterLabel(master))}
            />
          </li>
        ))}
      </NameChips>
    </ul>
  ) : null;

  const errorId = "masterIds-error";
  const hintId = "masterIds-hint";

  return (
    <FieldFrame
      label={label}
      required={required}
      hint={hint}
      hintId={hintId}
      error={error}
      errorId={errorId}
      className="gap-2"
    >
      <input
        type="hidden"
        name="masterIds"
        value={JSON.stringify(selected.map((m) => m.id))}
      />

      {max !== undefined && selected.length >= max ? (
        pills
      ) : (
        <SearchPicker
          // Emptied once a title comes back from its dialog.
          key={created.length}
          chosen={pills}
          label={t.searchLabel}
          placeholder={t.placeholder}
          options={options.map((m) => ({
            id: m.id,
            label: masterLabel(m),
            detail: m.artists,
          }))}
          excludedIds={excluded}
          onPick={(id) => add(id)}
          onCreate={(query) => {
            setTyped(query);
            setDialogOpen(true);
          }}
          createLabel={(query) => (query ? t.createNamed(query) : t.create)}
          noResultLabel={t.noResult}
          allSelectedLabel={t.allSelected}
          invalid={Boolean(error)}
          describedBy={error ? errorId : hint ? hintId : undefined}
        />
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent closeLabel={fr.catalog.artistForm.close}>
          <DialogHeader>
            <DialogTitle>{fr.catalog.masterForm.title}</DialogTitle>
          </DialogHeader>
          {dialogOpen && (
            <CreateMasterForm
              artists={allArtists}
              defaults={{ title: typed }}
              defaultCredits={
                mainArtist
                  ? [
                      {
                        artistId: mainArtist.id,
                        name: mainArtist.name,
                        role: "main",
                      },
                    ]
                  : undefined
              }
              onArtistCreated={(artist) =>
                setCreatedArtists((current) => [...current, artist])
              }
              onCancel={() => setDialogOpen(false)}
              onCreated={(master) => {
                setCreated((current) => [...current, master]);
                add(master.id, new Map(byId).set(master.id, master));
                setDialogOpen(false);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </FieldFrame>
  );
}
