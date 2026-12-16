"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { OptionSelect } from "@/components/projects/option-select";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { ChoiceCards } from "@/components/ui/choice-cards";
import { DialogButton } from "@/components/ui/dialog-button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import {
  CHECK_METHODS,
  CHECK_RESULTS,
  type CheckMethod,
  type CheckResult,
} from "@/lib/activations/model";
import {
  checkEvidence,
  withdrawEvidence,
} from "@/lib/activations/proof-actions";
import { activations } from "@/lib/i18n/fr/activations";

import { ReasonForm } from "@/components/ui/reason-form";

const fr = { activations };

const t = fr.activations.evidence;

function CheckForm({
  projectId,
  evidenceId,
  linkless,
  onDone,
}: {
  projectId: string;
  evidenceId: string;
  linkless: boolean;
  onDone: () => void;
}) {
  const [result, setResult] = useState<CheckResult>("verified");
  const [noteMissing, setNoteMissing] = useState(false);
  const { pending, error, run } = useWriteSubmit(onDone, t.checked);
  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const method = String(data.get("method")) as CheckMethod;
        const note = String(data.get("note") ?? "").trim();
        setNoteMissing(method === "other" && !note);
        if (method === "other" && !note) return;
        run(() =>
          checkEvidence({ projectId, evidenceId, result, method, note }),
        );
      }}
    >
      <ChoiceCards
        name="result"
        legend={t.result}
        required
        value={result}
        onChange={setResult}
        columns={3}
        choices={CHECK_RESULTS.map((r) => ({ value: r, label: t.results[r] }))}
      />
      <OptionSelect
        name="method"
        label={t.method}
        required
        items={Object.fromEntries(CHECK_METHODS.map((m) => [m, t.methods[m]]))}
        // Without a link nor a file, only a method described checks it
        // (verification_needs_method): proposed at once.
        defaultValue={linkless ? "other" : "link_opened"}
      />
      <TextareaField
        name="note"
        label={t.checkNote}
        rows={2}
        maxLength={2000}
        error={noteMissing ? fr.activations.errors.methodRequired : undefined}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.check}
        pendingLabel={fr.activations.saving}
        onCancel={onDone}
      />
    </form>
  );
}

/** « Vérifier » (writer or PDS validator) and « Retirer » (writer). */
export function EvidenceActions({
  projectId,
  evidenceId,
  canVerify,
  canWithdraw,
  linkless = false,
}: {
  projectId: string;
  evidenceId: string;
  canVerify: boolean;
  canWithdraw: boolean;
  // The proof has neither a link nor a file (a radio interview).
  linkless?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {canVerify && (
        <DialogButton label={t.check} size="xs" title={t.checkTitle}>
          {(close) => (
            <CheckForm
              projectId={projectId}
              evidenceId={evidenceId}
              linkless={linkless}
              onDone={close}
            />
          )}
        </DialogButton>
      )}
      {canWithdraw && (
        <DialogButton
          compact
          label={t.withdraw}
          size="xs"
          variant="ghost"
          title={t.withdrawTitle}
        >
          {(close) => (
            <ReasonForm
              label={t.withdrawReason}
              submitLabel={t.withdraw}
              doneMessage={t.withdrawn}
              run={(reason) =>
                withdrawEvidence({ projectId, evidenceId, reason })
              }
              onDone={close}
            />
          )}
        </DialogButton>
      )}
    </div>
  );
}
