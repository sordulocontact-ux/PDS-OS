"use client";

import { IconPlus, IconXmark } from "nucleo-sharp-essential";
import { useEffect, useRef, useState } from "react";

import { CreateArtistDialog } from "@/components/catalog/create-artist-dialog";
import { SearchPicker } from "@/components/catalog/search-picker";
import { IconDisc } from "@/components/icons";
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
import { cn } from "@/lib/utils";

const fr = { shell, artistSelections };

const cardClass =
  "flex flex-col gap-2 rounded-lg border border-[color:var(--border-hairline)] bg-[var(--surface-raised)] px-3 py-2.5";

/**
 * The guests of a collective, each on their son (03/12/2026, proto
 * docs/protos/juridique-par-son.html « Proposition », « Nouveau projet »):
 * one small card per title chosen, its guests' names and « + Invité »; at
 * rest a card is only its names (Sacha: the controls show on what is
 * changed), each name's ✕ discreet. « Invité sans son », a text button
 * under them, is the only way to a title « à nommer »: those guests are
 * listed in a card « Sans son »; before any title is chosen, nothing but
 * them. Without titles (a content collective, `titled` false), the guests
 * are all without a son, added by « + Invité ». An artist
 * picked on a son leaves « Sans son »; on another son, they are on both.
 * Never the main artist. Controlled by the form (`placements`).
 */
export function CollectiveGuests({
  sons,
  onRemoveSon,
  placements,
  onChange,
  artists,
  mainArtistId,
  onArtistCreated,
  titled = true,
}: {
  // The titles chosen, in their order.
  sons: MasterOption[];
  // False: a content collective, without titles (its guests all « sans
  // son », added by « + Invité »).
  titled?: boolean;
  onRemoveSon?: (id: string) => void;
  placements: GuestPlacement[];
  onChange: (next: GuestPlacement[]) => void;
  artists: ArtistOption[];
  mainArtistId: string | null;
  onArtistCreated: (artist: ArtistOption) => void;
}) {
  const t = fr.shell.newProject.collective;
  // The card whose search is open (a son's id, `loose`), one at a time.
  const [adding, setAdding] = useState<string | null>(null);
  const nameOf = new Map(artists.map((a) => [a.id, a.name]));
  const shown = placements.filter(
    (p) => p.artistId !== mainArtistId && nameOf.has(p.artistId),
  );
  const loose = shown.filter((p) => p.masterId === null);
  const sonName = new Map(sons.map((s) => [s.id, masterLabel(s)]));
  const withSons = titled;

  const adder = (key: string, masterId: string | null, where: string) =>
    adding === key ? (
      <GuestSearch
        artists={artists}
        // Already on this card, or the main artist: not offered again.
        excludedIds={
          new Set([
            ...(mainArtistId ? [mainArtistId] : []),
            ...shown
              .filter((p) =>
                masterId === null ? true : p.masterId === masterId,
              )
              .map((p) => p.artistId),
          ])
        }
        mainArtistId={mainArtistId}
        whereOf={(id) => {
          const on = shown.filter((p) => p.artistId === id);
          if (on.length === 0) return undefined;
          return on
            .map((p) =>
              p.masterId === null
                ? t.guestLoose
                : t.guestOn(sonName.get(p.masterId) ?? ""),
            )
            .join(", ");
        }}
        label={t.addGuestOn(where)}
        onPick={(artist) => {
          onChange(placeGuest(placements, artist.id, masterId));
          setAdding(null);
        }}
        onArtistCreated={onArtistCreated}
        onClose={() => setAdding(null)}
      />
    ) : null;

  const names = (list: GuestPlacement[], where: string) =>
    list.length > 0 ? (
      <ul aria-label={t.guestsOf(where)}>
        <NameChips>
          {list.map((p) => {
            const name = nameOf.get(p.artistId) ?? "";
            return (
              <li key={p.artistId} className="contents">
                <NameChip
                  name={name}
                  onRemove={() =>
                    onChange(removeGuest(placements, p.artistId, p.masterId))
                  }
                  removeLabel={t.removeGuest(name, where)}
                />
              </li>
            );
          })}
        </NameChips>
      </ul>
    ) : null;

  const addButton = (key: string, where: string) => (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-expanded={adding === key}
      aria-label={t.addGuestOn(where)}
      onClick={() => setAdding(adding === key ? null : key)}
    >
      <IconPlus aria-hidden />
      {t.addGuest}
    </Button>
  );

  return (
    <div className="flex flex-col gap-2">
      {sons.map((son) => {
        const name = masterLabel(son);
        return (
          <section key={son.id} aria-label={name} className={cardClass}>
            <div className="flex min-h-8 items-center gap-2">
              <IconDisc
                aria-hidden
                className="size-4 shrink-0 text-[color:var(--text-tertiary)]"
              />
              <span className="min-w-0 flex-1 truncate font-medium">
                {name}
              </span>
              {addButton(son.id, name)}
              {onRemoveSon && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t.removeSon(name)}
                  onClick={() => {
                    if (adding === son.id) setAdding(null);
                    onRemoveSon(son.id);
                  }}
                >
                  <IconXmark aria-hidden />
                </Button>
              )}
            </div>
            {names(
              shown.filter((p) => p.masterId === son.id),
              name,
            )}
            {adder(son.id, son.id, name)}
          </section>
        );
      })}

      {withSons ? (
        <>
          {loose.length > 0 && (
            <section aria-label={t.loose} className={cardClass}>
              <span className="flex min-h-8 items-center font-medium">
                {t.loose}
              </span>
              {names(loose, t.loose)}
            </section>
          )}
          {adding === "loose" ? (
            <div className={cardClass}>{adder("loose", null, t.loose)}</div>
          ) : sons.length === 0 && loose.length === 0 ? null : (
            <div>
              <Button
                type="button"
                variant="underline"
                size="sm"
                onClick={() => setAdding("loose")}
              >
                {t.looseAdd}
              </Button>
            </div>
          )}
        </>
      ) : (
        <>
          {names(loose, t.guestsField)}
          <div className={cn(adding === "loose" && "hidden")}>
            {addButton("loose", t.guestsField)}
          </div>
          {adder("loose", null, t.guestsField)}
        </>
      )}
    </div>
  );
}

/** The search of « + Invité », open in its card: focused at once, closed
 * by a pick, Escape or leaving it empty. Its last row creates an artist. */
function GuestSearch({
  artists,
  excludedIds,
  mainArtistId,
  whereOf,
  label,
  onPick,
  onArtistCreated,
  onClose,
}: {
  artists: ArtistOption[];
  excludedIds: ReadonlySet<string>;
  mainArtistId: string | null;
  // Where an artist already is (« sur Lignes de fuite », « sans son »).
  whereOf: (artistId: string) => string | undefined;
  label: string;
  onPick: (artist: ArtistOption) => void;
  onArtistCreated: (artist: ArtistOption) => void;
  onClose: () => void;
}) {
  const t = fr.artistSelections.picker;
  const c = fr.shell.newProject.collective;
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
          detail: whereOf(a.id),
        }))}
        excludedIds={excludedIds}
        uniqueLabels
        excludedNote={(option) =>
          option.id === mainArtistId
            ? c.guestIsMain(option.label)
            : c.guestOnCard(option.label)
        }
        onQueryChange={setQuery}
        onPick={(id) => {
          const artist = artists.find((a) => a.id === id);
          if (artist) onPick(artist);
        }}
        onCreate={(name) => setDialogName(name)}
        createLabel={(name) => (name ? t.createNamed(name) : t.create)}
        noResultLabel={t.noResult}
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
