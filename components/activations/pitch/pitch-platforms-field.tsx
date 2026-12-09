"use client";

import { useState } from "react";

import { ChipMultiChoice } from "@/components/ui/chip-choice";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { setPitchPlatforms } from "@/lib/activations/pitch/actions";
import {
  PITCH_PLATFORMS,
  type PitchPlatform,
} from "@/lib/activations/pitch/model";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";

import { usePitchTried } from "./pitch-tried";

const fr = { activationPitch };

const t = fr.activationPitch;

/** « Plateformes » of the pitch, in pills, saved at each click (a deposit
 * declared stays: the database keeps it). Red after a launch tried without
 * a platform nor a curator. */
export function PitchPlatformsField({
  projectId,
  activationId,
  chosen,
  missing,
}: {
  projectId: string;
  activationId: string;
  chosen: PitchPlatform[];
  // Neither a platform nor a curator: said once a launch was tried.
  missing: boolean;
}) {
  const { tried } = usePitchTried();
  const [value, setValue] = useState<PitchPlatform[]>(chosen);
  const { error, run } = useWriteSubmit(undefined, "");
  return (
    <ChipMultiChoice
      name="pitch-platforms"
      legend={t.prepare.platforms}
      options={PITCH_PLATFORMS.map((p) => ({
        value: p,
        label: t.platforms[p],
      }))}
      value={value}
      onChange={(next) => {
        setValue(next);
        run(() =>
          setPitchPlatforms({ projectId, activationId, platforms: next }),
        );
      }}
      error={
        error ??
        (tried && missing && value.length === 0
          ? t.prepare.destinationMissing
          : undefined)
      }
    />
  );
}
