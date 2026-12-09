import { IconTarget } from "nucleo-sharp-essential";

import { IconMobile } from "@/components/icons/mobile";
import { FactCard, FactCards } from "@/components/ui/fact-card";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import type { PitchView } from "@/lib/activations/pitch/queries";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";

import { LaunchPitchButton } from "./launch-pitch-button";
import { PitchCurators } from "./pitch-curators";
import { PitchPlatformsField } from "./pitch-platforms-field";
import { PitchTextCard } from "./pitch-text-card";
import { PitchTriedProvider } from "./pitch-tried";

const fr = { activationPitch };

const t = fr.activationPitch;

/**
 * « Préparer le pitch » (Sacha, 07/12/2026, proto prepPitch): the angle read
 * from the Brief de sortie, the pitch's text (required), the platforms in
 * pills, the curators of the Réseau (facultative), then « Lancer la
 * campagne ». Launched, the same read.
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
  return (
    <PitchTriedProvider>
      <div className="flex flex-col gap-5">
        <FactCards>
          {view.angle && (
            <FactCard
              label={t.prepare.angle}
              icon={IconTarget}
              value={view.angle}
              prose
              badge={<FactSourceHint label={t.prepare.angleSource} />}
              className="@md:col-span-2 @3xl:col-span-3"
            />
          )}
          <PitchTextCard
            projectId={projectId}
            activationId={activationId}
            body={view.text?.body ?? null}
            editable={editable}
          />
        </FactCards>
        {editable ? (
          <PitchPlatformsField
            projectId={projectId}
            activationId={activationId}
            chosen={chosen}
            missing={view.curators.length === 0}
          />
        ) : (
          chosen.length > 0 && (
            <FactCards>
              <FactCard
                label={t.prepare.platforms}
                icon={IconMobile}
                value={chosen.map((p) => t.platforms[p]).join(" · ")}
              />
            </FactCards>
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
