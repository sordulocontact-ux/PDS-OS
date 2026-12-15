"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useEffect, useRef, useState } from "react";

import { CreateArtistDialog } from "@/components/catalog/create-artist-dialog";
import { SearchPicker } from "@/components/catalog/search-picker";
import { Button } from "@/components/ui/button";
import { NameChip, NameChips } from "@/components/ui/name-chip";
import {
  masterLabel,
  type ArtistOption,
  type MasterOption,
} from "@/lib/catalog/types";
import { artistSelections } from "@/lib/i18n/fr/artist-selections";
import { shell } from "@/lib/i18n/fr/shell";
import {
  placeGuest,
  removeGuest,
  type GuestPlacement,
} from "@/lib/projects/guest-placements";

const fr = { shell, artistSelections };

/**
 * The artists invited to a collective without a son (Sacha 15/12/2026), its
 * field « Artistes invités », beside the sons: each becomes a title « à
 * nommer » with a deal, tied to its son later in « Titres » (« Déplacer sur
 * un son »). The artists credited on a son chosen come with it
 * (CollectiveSons) and are not offered here. Their names, each with its ✕,
 * then « + Artiste », whose search opens in place. Never the main artist.
 * Controlled by the form (`placements`).
 */
export function CollectiveGuests({
  sons,
  placements,
  onChange,
  artists,
  mainArtistId,
  onArtistCreated,
}: {
  // The titles chosen: an artist they bring is already invited.
  sons: MasterOption[];
  placements: GuestPlacement[];
  onChange: (next: GuestPlacement[]) => void;
  artists: ArtistOption[];
  mainArtistId: string | null;
  onArtistCreated: (artist: ArtistOption) => void;
}) {
  const t = fr.shell.newProject.collective;
  const [adding, setAdding] = useState(false);
  const nameOf = new Map(artists.map((a) => [a.id, a.name]));
  const sonName = new Map(sons.map((s) => [s.id, masterLabel(s)]));
  const shown = placements.filter(
    (p) => p.artistId !== mainArtistId && nameOf.has(p.artistId),
  );
  const loose = shown.filter((p) => p.masterId === null);
  // Where an artist already is: the sons that bring them.
  const sonsOf = (id: string) =>
    shown
      .filter((p) => p.artistId === id && p.masterId !== null)
      .map((p) => sonName.get(p.masterId ?? "") ?? "")
      .filter(Boolean);

  return (
    <div className="flex flex-col gap-2">
      {loose.length > 0 && (
        <ul aria-label={t.guestsField}>
          <NameChips>
            {loose.map((p) => {
              const name = nameOf.get(p.artistId) ?? "";
              return (
                <li key={p.artistId} className="contents">
                  <NameChip
                    name={name}
                    onRemove={() =>
                      onChange(removeGuest(placements, p.artistId, null))
                    }
                    removeLabel={t.removeGuest(name)}
                  />
                </li>
              );
            })}
          </NameChips>
        </ul>
      )}
      {adding ? (
        <GuestSearch
          artists={artists}
          excludedIds={
            new Set([
              ...(mainArtistId ? [mainArtistId] : []),
              ...shown.map((p) => p.artistId),
            ])
          }
          excludedNote={(id, name) => {
            if (id === mainArtistId) return t.guestIsMain(name);
            const on = sonsOf(id);
            return on.length > 0
              ? t.guestWithSon(name, on.join(", "))
              : t.guestAlready(name);
          }}
          label={t.addGuestSearch}
          onPick={(artist) => {
            onChange(placeGuest(placements, artist.id, null));
            setAdding(false);
          }}
          onArtistCreated={onArtistCreated}
          onClose={() => setAdding(false)}
        />
      ) : (
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setAdding(true)}
          >
            <IconPlus aria-hidden />
            {t.addGuest}
          </Button>
        </div>
      )}
    </div>
  );
}

/** The search of « + Artiste », open in place: focused at once, closed by
 * a pick, Escape or leaving it empty. Its last row creates an artist. */
function GuestSearch({
  artists,
  excludedIds,
  excludedNote,
  label,
  onPick,
  onArtistCreated,
  onClose,
}: {
  artists: ArtistOption[];
  excludedIds: ReadonlySet<string>;
  // Why an artist is not offered (the main artist, brought by a son…).
  excludedNote: (artistId: string, name: string) => string;
  label: string;
  onPick: (artist: ArtistOption) => void;
  onArtistCreated: (artist: ArtistOption) => void;
  onClose: () => void;
}) {
  const t = fr.artistSelections.picker;
  const box = useRef<HTMLDivElement>(null);
  const [dialogName, setDialogName] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    box.current?.querySelector("input")?.focus();
  }, []);

  return (
    <div
      ref={box}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !query) {
          event.stopPropagation();
          onClose();
        }
      }}
      onBlur={(event) => {
        // Left empty, the search closes; a name typed stays to be picked.
        if (
          !query &&
          dialogName === null &&
          !event.currentTarget.contains(event.relatedTarget as Node | null)
        )
          onClose();
      }}
    >
      <SearchPicker
        label={label}
        placeholder={t.placeholder}
        options={artists.map((a) => ({
          id: a.id,
          label: a.name,
        }))}
        excludedIds={excludedIds}
        uniqueLabels
        excludedNote={(option) => excludedNote(option.id, option.label)}
        onQueryChange={setQuery}
        onPick={(id) => {
          const artist = artists.find((a) => a.id === id);
          if (artist) onPick(artist);
        }}
        onCreate={(name) => setDialogName(name)}
        createLabel={(name) => (name ? t.createNamed(name) : t.create)}
        // A name typed that is an artist already invited (brought by a son):
        // the list says where they are rather than « aucun artiste ».
        noResultLabel={(query) => {
          const typed = query.trim().toLowerCase();
          const held = artists.find(
            (a) =>
              excludedIds.has(a.id) && a.name.toLowerCase().includes(typed),
          );
          return held ? excludedNote(held.id, held.name) : t.noResult(query);
        }}
        allSelectedLabel={t.allSelected}
      />
      <CreateArtistDialog
        open={dialogName !== null}
        onOpenChange={(open) => !open && setDialogName(null)}
        initialName={dialogName ?? ""}
        onCreated={(artist) => {
          onArtistCreated(artist);
          onPick(artist);
        }}
      />
    </div>
  );
}
