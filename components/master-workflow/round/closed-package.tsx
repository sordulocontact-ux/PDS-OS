"use client";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterRound } from "@/lib/i18n/fr/master-round";
import { sendRound } from "@/lib/master-workflow/round-actions";

const fr = { masterRound };

const t = fr.masterRound.closed;

/**
 * « Le dossier de Karim s'est fermé le … » at the head of the step, for
 * the owner (audit Master du 04/12/2026, M-B1): why (expired, or withdrawn
 * with its reason), what stays (what he deposited), and « Renvoyer le
 * dossier » — a new link to the same package, from the same server action
 * as before.
 */
export function ClosedPackage({
  projectId,
  stage,
  title,
  line,
}: {
  projectId: string;
  stage: "mix" | "mastering";
  title: string;
  line: string;
}) {
  const resend = useWriteSubmit(() => undefined, t.resent);
  return (
    <>
      <p className="text-body-md font-semibold">{title}</p>
      <p className="text-body-sm text-[color:var(--text-secondary)]">{line}</p>
      <Button
        size="sm"
        className="self-start"
        disabled={resend.pending}
        onClick={() =>
          resend.run(() => sendRound(projectId, stage, "", null, t.resent))
        }
      >
        {t.resend}
      </Button>
      <FormMessage kind="error">{resend.error}</FormMessage>
    </>
  );
}
