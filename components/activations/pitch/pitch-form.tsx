"use client";

import { SettingsRow } from "@/components/settings/settings-row";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { Rows } from "@/components/ui/rows";
import { SavedChips } from "@/components/ui/saved-chips";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import {
  savePitchText,
  setPitchPlatforms,
} from "@/lib/activations/pitch/actions";
import {
  PITCH_PLATFORMS,
  type PitchPlatform,
} from "@/lib/activations/pitch/model";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";
import type { WriteResult } from "@/lib/utils/write-result";

import { PITCH_FIELD_IDS, usePitchTried, type PitchField } from "./pitch-tried";

const fr = { activationPitch };

const t = fr.activationPitch;

const ID = PITCH_FIELD_IDS;

/**
 * The pitch to prepare, its controls in sight (Sacha, 01/01/2027, as the
 * Fiche of a content): the angle of the Brief de sortie to lean on, the
 * pitch's text, the platforms in chips, each saved as it is filled (a deposit
 * declared stays: the database keeps it). Red after a launch tried: the text,
 * then the platforms when there is no curator either.
 */
export function PitchForm({
  projectId,
  activationId,
  angle,
  body,
  chosen,
  hasCurators,
}: {
  projectId: string;
  activationId: string;
  angle: string | null;
  body: string | null;
  chosen: PitchPlatform[];
  hasCurators: boolean;
}) {
  const { tried, saving } = usePitchTried();
  const ids = { projectId, activationId };
  const track = async (
    field: PitchField,
    filled: boolean,
    write: () => Promise<WriteResult>,
  ) => {
    if (filled) saving.current.add(field);
    try {
      return await write();
    } finally {
      saving.current.delete(field);
    }
  };
  const textError = tried && !body?.trim() ? t.prepare.textMissing : null;
  const platformsError =
    tried && !hasCurators && chosen.length === 0
      ? t.prepare.destinationMissing
      : null;
  return (
    <Rows>
      {angle && (
        <SettingsRow
          label={t.prepare.angle}
          hint={<FactSourceHint label={t.prepare.angleSource} />}
          stack
        >
          <p className="text-sm whitespace-pre-line">{angle}</p>
        </SettingsRow>
      )}
      <SettingsRow
        label={t.prepare.text}
        htmlFor={ID.text}
        required
        error={textError}
        errorId={`${ID.text}-error`}
        stack
      >
        <SavedTextArea
          id={ID.text}
          label={t.prepare.text}
          value={body ?? ""}
          placeholder={t.prepare.textPlaceholder}
          maxLength={20000}
          invalid={Boolean(textError)}
          describedBy={textError ? `${ID.text}-error` : undefined}
          doneMessage={`${t.prepare.saved}.`}
          onSave={(text) =>
            track("text", Boolean(text), () =>
              savePitchText({ ...ids, body: text }),
            )
          }
        />
      </SettingsRow>
      <SettingsRow
        label={t.prepare.platforms}
        error={platformsError}
        errorId={`${ID.platforms}-error`}
        stack
      >
        <SavedChips
          id={ID.platforms}
          label={t.prepare.platforms}
          chips={PITCH_PLATFORMS.map((key) => ({
            key,
            label: t.platforms[key],
          }))}
          chosen={chosen}
          describedBy={platformsError ? `${ID.platforms}-error` : undefined}
          doneMessage={`${t.prepare.platformsSaved}.`}
          onChange={(keys) =>
            track("platforms", keys.length > 0, () =>
              setPitchPlatforms({
                ...ids,
                platforms: PITCH_PLATFORMS.filter((p) => keys.includes(p)),
              }),
            )
          }
        />
      </SettingsRow>
    </Rows>
  );
}
