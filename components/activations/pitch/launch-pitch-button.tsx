"use client";

import { FormMessage } from "@/components/auth/form-message";
import { useOpenPoint } from "@/components/marketing/action/use-open-point";
import { goToField } from "@/components/shell/journey/go-to-field";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { launchPitch } from "@/lib/activations/pitch/actions";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";

import { PITCH_FIELD_IDS, usePitchTried } from "./pitch-tried";

const fr = { activationPitch };

const t = fr.activationPitch.prepare;

/**
 * « Lancer la campagne » at the foot of « Préparer le pitch »: what is
 * missing turns red in its place after the try (the pitch, at least one
 * platform or one curator), said once here, focus on the first; never a
 * disabled button. Launched, the page opens « Déposer les pitchs ».
 */
export function LaunchPitchButton({
  projectId,
  activationId,
  hasText,
  hasDestination,
  releaseDate,
}: {
  projectId: string;
  activationId: string;
  releaseDate: string | null;
  hasText: boolean;
  hasDestination: boolean;
}) {
  const { tried, setTried, saving } = usePitchTried();
  const open = useOpenPoint();
  const { pending, error, run } = useWriteSubmit(
    () => open("prepare", "launch"),
    t.launched,
  );
  const missing = !hasText
    ? t.textMissing
    : !hasDestination
      ? t.destinationMissing
      : null;
  return (
    <div className="flex flex-col items-start gap-2">
      {tried && missing && <FormMessage kind="error">{missing}</FormMessage>}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <Button
        disabled={pending}
        onClick={() => {
          setTried(true);
          // What is on its way counts; the server checks what it receives.
          if (!hasText && !saving.current.has("text"))
            return goToField(PITCH_FIELD_IDS.text);
          if (!hasDestination && !saving.current.has("platforms"))
            return goToField(PITCH_FIELD_IDS.platforms);
          run(() => launchPitch({ projectId, activationId, releaseDate }));
        }}
      >
        {t.launch}
      </Button>
    </div>
  );
}
