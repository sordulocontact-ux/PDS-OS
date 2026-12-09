"use client";

import { FormMessage } from "@/components/auth/form-message";
import { useOpenPoint } from "@/components/marketing/action/use-open-point";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import {
  closePitchDeposits,
  declarePitchDeposit,
  noteCuratorReply,
  sendCuratorPitch,
} from "@/lib/activations/pitch/actions";
import type { PitchPlatform } from "@/lib/activations/pitch/model";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";

const fr = { activationPitch };

const t = fr.activationPitch.deposit;

type Ids = { projectId: string; activationId: string };

/** A platform's gestures: « Copier le pitch », « Pitch déposé » (declared:
 * PDS OS deposits nothing itself). */
export function PlatformDepositButtons({
  ids,
  platform,
  pitch,
}: {
  ids: Ids;
  platform: PitchPlatform;
  pitch: string;
}) {
  const { pending, error, run } = useWriteSubmit(undefined, "");
  return (
    <span className="flex flex-col gap-1.5">
      <span className="flex flex-wrap gap-2">
        <CopyButton value={pitch} label={t.copy} copiedLabel={t.copied} size="sm" />
        <Button
          size="sm"
          disabled={pending}
          onClick={() => run(() => declarePitchDeposit({ ...ids, platform }))}
        >
          {t.declare}
        </Button>
      </span>
      {error && <span className="text-body-sm text-error">{error}</span>}
    </span>
  );
}

/** A curator's gestures from the release day: « Envoyer le pitch » by
 * e-mail when the Réseau has their address, else « Copier » then « Déclarer
 * l'envoi »; sent, « Noter sa réponse ». */
export function CuratorButtons({
  ids,
  targetId,
  name,
  hasEmail,
  body,
  sent,
}: {
  ids: Ids;
  targetId: string;
  name: string;
  hasEmail: boolean;
  // The pitch and the public listen link, as the curator reads it.
  body: string;
  sent: boolean;
}) {
  const { pending, error, run } = useWriteSubmit(undefined, "");
  const send = (how: "email" | "declare") =>
    run(() => sendCuratorPitch({ ...ids, targetId, body, how }));
  return (
    <span className="flex flex-col gap-1.5">
      <span className="flex flex-wrap gap-2">
        {sent ? (
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() =>
              run(() =>
                noteCuratorReply({ projectId: ids.projectId, targetId, name }),
              )
            }
          >
            {t.reply}
          </Button>
        ) : hasEmail ? (
          <Button size="sm" disabled={pending} onClick={() => send("email")}>
            {t.send}
          </Button>
        ) : (
          <>
            <CopyButton
              value={body}
              label={t.copyCurator}
              copiedLabel={t.copied}
              size="sm"
            />
            <Button size="sm" disabled={pending} onClick={() => send("declare")}>
              {t.declareSent}
            </Button>
          </>
        )}
      </span>
      {error && <span className="text-body-sm text-error">{error}</span>}
    </span>
  );
}

/** « Clore les dépôts »: refused without any deposit (« Déposez au moins un
 * pitch. »); closed, the page opens « Mesurer ». */
export function ClosePitchDepositsButton({ ids }: { ids: Ids }) {
  const open = useOpenPoint();
  const { pending, error, run } = useWriteSubmit(
    () => open("launch", "measure"),
    t.closed,
  );
  return (
    <div className="flex flex-col items-start gap-2">
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <Button disabled={pending} onClick={() => run(() => closePitchDeposits(ids))}>
        {t.close}
      </Button>
    </div>
  );
}
