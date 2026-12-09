"use client";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { closePitch } from "@/lib/activations/pitch/actions";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";

const fr = { activationPitch };

const t = fr.activationPitch.measure;

/** « Clore l'action », or « Clore sans playlist » when none was obtained. */
export function ClosePitchButton({
  projectId,
  activationId,
  count,
}: {
  projectId: string;
  activationId: string;
  count: number;
}) {
  const { pending, error, run } = useWriteSubmit(undefined, `${t.closed(count)}.`);
  return (
    <div className="flex flex-col items-start gap-2">
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <Button
        disabled={pending}
        onClick={() =>
          run(() => closePitch({ projectId, activationId, count }))
        }
      >
        {count > 0 ? t.close : t.closeEmpty}
      </Button>
    </div>
  );
}
