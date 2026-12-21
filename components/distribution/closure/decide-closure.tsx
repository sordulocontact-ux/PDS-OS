"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { useDistributionRelease } from "@/components/distribution/frame/release-scope";
import { Button } from "@/components/ui/button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { decideClosure } from "@/lib/distribution/closure-gestures";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { dialogs, distributionJourney };

const t = fr.distributionJourney.closure;

/**
 * The validator decides the closure at the foot of its document (audit du
 * 04/12/2026, lot 8, as D-B3 for the dossier: the reason was shown beside
 * « Valider la clôture »): « Valider la clôture », then « Refuser » in
 * outline, which opens its reason — required, said in red after a try.
 * Same server action (decide_distribution_closure).
 */
export function DecideClosure({
  projectId,
  closureId,
  owner,
}: {
  projectId: string;
  closureId: string;
  owner: string;
}) {
  const releaseId = useDistributionRelease();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const approve = useWriteSubmit(undefined, t.approved);
  const refuse = useWriteSubmit(() => setOpen(false), t.refused(owner));
  const decide = (yes: boolean) =>
    decideClosure({
      projectId,
      releaseId,
      closureId,
      approve: yes,
      note: yes ? "" : note.trim(),
      done: yes ? t.approved : t.refused(owner),
    });
  return (
    <div id="closure-decision" className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="outline"
          disabled={approve.pending}
          onClick={() => {
            setTried(false);
            setOpen(true);
          }}
        >
          {t.refuse}
        </Button>
        <Button
          disabled={approve.pending}
          aria-busy={approve.pending || undefined}
          onClick={() => approve.run(() => decide(true))}
        >
          {t.approve}
        </Button>
      </div>
      <FormMessage kind="error">{approve.error}</FormMessage>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.refuseTitle}
        closeLabel={fr.dialogs.close}
      >
        <form
          className="flex flex-col gap-5"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            if (!note.trim()) return;
            refuse.run(() => decide(false));
          }}
        >
          <TextareaField
            name="closure-refusal"
            label={t.reason}
            required
            rows={3}
            maxLength={2000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            hint={t.reasonHint(owner)}
            error={tried && !note.trim() ? t.reasonRequired : undefined}
          />
          <FormMessage kind="error">{refuse.error}</FormMessage>
          <DialogFormActions
            pending={refuse.pending}
            submitLabel={t.refuse}
            onCancel={() => setOpen(false)}
          />
        </form>
      </FormDialog>
    </div>
  );
}
