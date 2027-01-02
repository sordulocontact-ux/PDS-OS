"use client";

import { useSyncExternalStore } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { AddEmailButton } from "@/components/network/add-email-button";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterRound } from "@/lib/i18n/fr/master-round";
import { markRoundSent } from "@/lib/master-workflow/round-actions";

const fr = { masterRound };

const t = fr.masterRound;

const useOrigin = () =>
  useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );

/**
 * « Lien créé, e-mail non parti » at the head of the step, for the owner:
 * the link to copy, then « Marquer comme envoyé » — the same server action
 * as the link's « ⋯ » in the round's frame. The address is asked for only
 * when the Réseau has none.
 */
export function SendLinkTodo({
  projectId,
  stage,
  engineer,
  contactId,
  email,
  transmissionId,
  linkId,
  path,
}: {
  projectId: string;
  stage: "mix" | "mastering";
  engineer: string;
  contactId: string | null;
  email: string | null;
  transmissionId: string;
  linkId: string;
  path: string;
}) {
  const origin = useOrigin();
  const mark = useWriteSubmit(() => undefined, t.link.marked);
  return (
    <>
      <p className="text-body-md font-semibold">{t.sendLink.title}</p>
      {contactId && !email && (
        <p className="flex flex-wrap items-center gap-2 text-body-sm text-[color:var(--text-secondary)]">
          {t.sendLink.noAddress(engineer)}
          <AddEmailButton
            projectId={projectId}
            contactId={contactId}
            name={engineer}
          />
        </p>
      )}
      <span className="flex flex-wrap gap-2">
        <CopyButton
          value={() => `${origin}${path}`}
          label={t.sendLink.copy}
          copiedLabel={t.sendLink.copied}
          variant="default"
          size="sm"
        />
        <Button
          size="sm"
          variant="outline"
          disabled={mark.pending}
          onClick={() =>
            mark.run(() =>
              markRoundSent(projectId, stage, transmissionId, linkId),
            )
          }
        >
          {t.link.markSent}
        </Button>
      </span>
      <FormMessage kind="error">{mark.error}</FormMessage>
    </>
  );
}
