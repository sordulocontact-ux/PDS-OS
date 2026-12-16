"use client";

import { IconXmark } from "nucleo-sharp-essential";

import { IconDisc } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { masterLabel, type MasterOption } from "@/lib/catalog/types";
import { shell } from "@/lib/i18n/fr/shell";
import type { GuestPlacement } from "@/lib/projects/guest-placements";

const fr = { shell };

/**
 * The sons chosen for a collective (Sacha 15/12/2026): one card per title,
 * its ✕ to drop it, and under its name the artists it brings, read only
 * (« feat. Mona Lys, Aya Nour »): the artists credited on the title come
 * with it, each with a deal. Who takes part in a son is not changed here:
 * that is « Titres » of the project, once created.
 */
export function CollectiveSons({
  sons,
  onRemoveSon,
  placements,
  artistNames,
  mainArtistId,
}: {
  sons: MasterOption[];
  onRemoveSon?: (id: string) => void;
  placements: GuestPlacement[];
  artistNames: ReadonlyMap<string, string>;
  mainArtistId: string | null;
}) {
  const t = fr.shell.newProject.collective;
  return (
    <ul className="flex flex-col gap-2">
      {sons.map((son) => {
        const name = masterLabel(son);
        const guests = placements
          .filter((p) => p.masterId === son.id && p.artistId !== mainArtistId)
          .flatMap((p) => artistNames.get(p.artistId) ?? []);
        return (
          <li
            key={son.id}
            className="flex min-h-12 items-center gap-2 rounded-lg border border-[color:var(--border-hairline)] bg-[var(--surface-raised)] px-3 py-2"
          >
            <IconDisc
              aria-hidden
              className="size-4 shrink-0 text-[color:var(--text-tertiary)]"
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium">{name}</span>
              {guests.length > 0 && (
                <span className="truncate text-xs text-muted-foreground">
                  {t.sonGuests(guests)}
                </span>
              )}
            </span>
            {onRemoveSon && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t.removeSon(name)}
                onClick={() => onRemoveSon(son.id)}
              >
                <IconXmark aria-hidden />
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
