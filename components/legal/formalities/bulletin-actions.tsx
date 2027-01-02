"use client";

import { IconPenWriting2 } from "nucleo-sharp-essential";
import { useState } from "react";

import { useLegalAction } from "@/components/legal/use-legal-action";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DialogButton } from "@/components/ui/dialog-button";
import { ReasonForm } from "@/components/ui/reason-form";
import { RowActions } from "@/components/ui/row-actions";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { regenerateRenamedBulletin } from "@/lib/legal/formalities/actions";
import { formalityStep } from "@/lib/legal/formalities/step-actions";
import type { FormalityView } from "@/lib/legal/formalities/types";

import { useBulletinEditing } from "./bulletin-view";
import { DepositForm } from "./deposit-form";
import { SacemAnswerForm } from "./sacem-answer-form";

const fr = { dialogs, legalBulletin, legalFormalities };

const GENERATED = ["document_ready", "signatures_pending", "ready_to_submit"];

/**
 * What is left to do on a generated bulletin, on its heading's line: one
 * main button at most (Sacha, 02/01/2027: three buttons once filed « c'est
 * bizarre »). The documents are links under the heading, « En traitement »
 * one of the SACEM's answers, the partial declaration in « ⋯ ».
 */
export function BulletinActions({
  projectId,
  masterId,
  f,
}: {
  projectId: string;
  masterId: string;
  f: FormalityView;
}) {
  const t = fr.legalFormalities.page;
  const tr = fr.legalFormalities.transitions;
  const a = fr.legalBulletin.actions;
  const { pending, run } = useLegalAction();
  return (
    <div className="flex flex-wrap items-center gap-2 empty:hidden">
      {GENERATED.includes(f.status) && <EditButton f={f} />}
      {GENERATED.includes(f.status) && f.staleTitle && (
        <Button
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={() =>
            run(
              () => regenerateRenamedBulletin(projectId, masterId, f.id),
              undefined,
              a.newVersion,
            )
          }
        >
          {a.newVersion}
        </Button>
      )}
      {f.status === "signatures_pending" && (
        <RowActions
          label={a.more}
          size="icon-lg"
          actions={[
            {
              key: "partial",
              label: t.partial,
              icon: IconPenWriting2,
              dialog: {
                title: t.partial,
                size: "compact",
                body: (close) => (
                  <ReasonForm
                    label={t.partialReason}
                    submitLabel={t.partial}
                    doneMessage={tr.partial}
                    run={(reason) =>
                      formalityStep(projectId, f.id, "partial", reason)
                    }
                    onDone={close}
                  />
                ),
              },
            },
          ]}
        />
      )}
      {f.status === "ready_to_submit" && !f.staleTitle && (
        <DialogButton
          label={t.submit}
          size="default"
          variant="default"
          title={t.submit}
        >
          {(close) => (
            <DepositForm
              projectId={projectId}
              formalityId={f.id}
              onDone={close}
            />
          )}
        </DialogButton>
      )}
      {["submitted", "processing"].includes(f.status) && (
        <DialogButton
          label={t.answer}
          size="default"
          variant="default"
          title={t.answer}
        >
          {(close) => (
            <SacemAnswerForm
              projectId={projectId}
              formalityId={f.id}
              canProcess={f.status === "submitted"}
              onDone={close}
            />
          )}
        </DialogButton>
      )}
      {f.status === "rejected" && (
        <Button
          disabled={pending}
          onClick={() =>
            run(
              () => formalityStep(projectId, f.id, "restart", ""),
              undefined,
              tr.restart,
            )
          }
        >
          {t.restart}
        </Button>
      )}
    </div>
  );
}

/** « Modifier », which says first that the signatures will no longer count. */
function EditButton({ f }: { f: FormalityView }) {
  const a = fr.legalBulletin.actions;
  const view = useBulletinEditing();
  const [asking, setAsking] = useState(false);
  const signed = f.signatures.filter((x) => x.status === "signed").length;
  return (
    <>
      <Button variant="outline" onClick={() => setAsking(true)}>
        {a.edit}
      </Button>
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={a.editTitle}
        description={a.editBody(signed)}
        cancelLabel={fr.dialogs.cancel}
        closeLabel={fr.dialogs.close}
        confirmLabel={a.edit}
        onConfirm={() => {
          setAsking(false);
          view?.setEditing(true);
        }}
      />
    </>
  );
}
