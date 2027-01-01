import { FactRow, FactRows } from "@/components/ui/fact-row";
import type { PitchView } from "@/lib/activations/pitch/queries";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";

import { LaunchPitchButton } from "./launch-pitch-button";
import { PitchCurators } from "./pitch-curators";
import { PitchForm } from "./pitch-form";
import { PitchTriedProvider } from "./pitch-tried";

const fr = { activationPitch };

const t = fr.activationPitch;

/**
 * « Préparer le pitch » (Sacha, 07/12/2026, proto prepPitch; controls in
 * sight since 01/01/2027): the angle read from the Brief de sortie, the
 * pitch's text, the platforms (`PitchForm`), the curators of the Réseau, then
 * « Lancer la campagne ». Launched, the same read line by line.
 */
export function PitchPrepare({
  projectId,
  activationId,
  view,
  editable,
  releaseDate,
}: {
  projectId: string;
  activationId: string;
  view: PitchView;
  releaseDate: string | null;
  // The owner, while the campaign is prepared.
  editable: boolean;
}) {
  const chosen = view.platforms.map((p) => p.platform);
  const read = [
    {
      label: t.prepare.angle,
      value: view.angle,
      source: t.prepare.angleSource,
    },
    { label: t.prepare.text, value: view.text?.body ?? null, source: null },
    {
      label: t.prepare.platforms,
      value: chosen.map((p) => t.platforms[p]).join(" · "),
      source: null,
    },
  ].filter((f) => f.value);
  return (
    <PitchTriedProvider>
      <div className="flex flex-col gap-5">
        {editable ? (
          <PitchForm
            projectId={projectId}
            activationId={activationId}
            angle={view.angle}
            body={view.text?.body ?? null}
            chosen={chosen}
            hasCurators={view.curators.length > 0}
          />
        ) : (
          read.length > 0 && (
            <FactRows>
              {read.map((f) => (
                <FactRow
                  key={f.label}
                  label={f.label}
                  value={<span className="whitespace-pre-line">{f.value}</span>}
                  source={f.source}
                />
              ))}
            </FactRows>
          )
        )}
        <PitchCurators
          projectId={projectId}
          activationId={activationId}
          curators={view.curators}
          editable={editable}
        />
        {editable && (
          <LaunchPitchButton
            projectId={projectId}
            activationId={activationId}
            hasText={Boolean(view.text?.body.trim())}
            hasDestination={chosen.length > 0 || view.curators.length > 0}
            releaseDate={releaseDate}
          />
        )}
      </div>
    </PitchTriedProvider>
  );
}
