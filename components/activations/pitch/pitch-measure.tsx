import { IconUnorderedList } from "nucleo-sharp-essential";

import { PersonCard } from "@/components/legal/sons/person-card";
import { ButtonRoll, buttonVariants } from "@/components/ui/button";
import { FactCards } from "@/components/ui/fact-card";
import { ToneCallout } from "@/components/ui/tone-callout";
import type { PitchView } from "@/lib/activations/pitch/queries";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";
import { formatShortDay } from "@/lib/utils/day";

import { AddPlaylistButton } from "./add-playlist-button";
import { ClosePitchButton } from "./close-pitch-button";

const fr = { activationPitch };

const t = fr.activationPitch;
const fans = new Intl.NumberFormat("fr-FR");

/**
 * « Noter les playlists obtenues » (Sacha, 07/12/2026, proto ptMesurer):
 * one card per playlist (its name, platform, day added, link; for a Deezer
 * link, its fans read by code), « Ajouter une playlist », then « Clore
 * l'action » — « Clore sans playlist » when nothing took. Closed: « Action
 * close : 2 playlists obtenues. ».
 */
export function PitchMeasure({
  projectId,
  activationId,
  view,
  canAct,
  closed,
  today,
}: {
  projectId: string;
  activationId: string;
  view: PitchView;
  canAct: boolean;
  closed: boolean;
  today: string;
}) {
  const n = view.playlists.length;
  return (
    <div className="flex flex-col gap-4">
      {closed && (
        <ToneCallout tone="success">{`${t.measure.closed(n)}.`}</ToneCallout>
      )}
      {(n > 0 || canAct) && (
        <FactCards>
          {view.playlists.map((p) => (
            <PersonCard
              key={p.id}
              name={p.name}
              icon={<IconUnorderedList />}
              sub={`${t.measure.line(t.platforms[p.platform], formatShortDay(p.addedOn, { bare: true }))}${p.fans !== null ? t.measure.fans(fans.format(p.fans)) : ""}`}
              note={
                p.url ? (
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className: "self-start",
                    })}
                  >
                    <ButtonRoll>{t.measure.open}</ButtonRoll>
                  </a>
                ) : undefined
              }
            />
          ))}
          {canAct && (
            <AddPlaylistButton
              projectId={projectId}
              activationId={activationId}
              today={today}
            />
          )}
        </FactCards>
      )}
      {canAct && (
        <ClosePitchButton
          projectId={projectId}
          activationId={activationId}
          count={n}
        />
      )}
    </div>
  );
}
