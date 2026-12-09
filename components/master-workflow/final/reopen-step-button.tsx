"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { Button } from "@/components/ui/button";
import { ChipChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import { reopenReceivedMaster } from "@/lib/master-workflow/title-start-actions";

const fr = { dialogs, masterReceived };

const t = fr.masterReceived;

/**
 * « Rouvrir une étape » on a master final received (subject 12): the
 * mixing or the mastering, and why — a correction is needed. The received
 * file stays at the Catalogue; the title goes back into the workflow.
 */
export function ReopenStepButton({
  projectId,
  masterId,
  size = "sm",
}: {
  projectId: string;
  masterId: string;
  // Beside a main button of the default size.
  size?: "sm" | "default";
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size={size}
        onClick={() => setOpen(true)}
      >
        {t.reopen.open}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.reopen.title}
        closeLabel={fr.dialogs.close}
      >
        {open && (
          <ReopenForm
            projectId={projectId}
            masterId={masterId}
            onClose={() => setOpen(false)}
          />
        )}
      </FormDialog>
    </>
  );
}

function ReopenForm({
  projectId,
  masterId,
  onClose,
}: {
  projectId: string;
  masterId: string;
  onClose: () => void;
}) {
  const [stage, setStage] = useState<"mix" | "mastering" | null>(null);
  const [reason, setReason] = useState("");
  const [tried, setTried] = useState(false);
  const submit = useWriteSubmit(onClose, t.reopen.done.mix);
  const errors = {
    stage: !stage ? t.errors.stage : undefined,
    reason: !reason.trim() ? t.errors.reason : undefined,
  };
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (!stage || errors.reason) return;
        submit.run(
          () => reopenReceivedMaster({ projectId, masterId, stage, reason }),
          t.reopen.done[stage],
        );
      }}
    >
      <FormRows>
        <ChipChoice
          name={`reopen-${masterId}`}
          legend={t.reopen.legend}
          required
          options={[
            { value: "mix", label: t.reopen.mix },
            { value: "mastering", label: t.reopen.mastering },
          ]}
          value={stage}
          onChange={setStage}
          error={tried ? errors.stage : undefined}
        />
        <TextareaField
          name={`reopen-reason-${masterId}`}
          label={t.reopen.reason}
          required
          rows={3}
          maxLength={2000}
          value={reason}
          error={tried ? errors.reason : undefined}
          onChange={(e) => setReason(e.target.value)}
        />
      </FormRows>
      <FormMessage kind="error">{submit.error}</FormMessage>
      <DialogFormActions
        pending={submit.pending}
        submitLabel={t.reopen.submit}
        onCancel={onClose}
      />
    </form>
  );
}
