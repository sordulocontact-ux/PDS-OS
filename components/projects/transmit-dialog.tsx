"use client";

import { IconPaperPlane2 } from "nucleo-sharp-essential";
import { useActionState, useEffect, useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { OptionSelect } from "@/components/projects/option-select";
import { Button } from "@/components/ui/button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormLayoutProvider } from "@/components/ui/form-layout";
import { FormRows } from "@/components/ui/form-row";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { idleFormState } from "@/lib/auth/form-state";
import { transmission } from "@/lib/i18n/fr/transmission";
import { transmitProject } from "@/lib/projects/transmission-actions";

const fr = { transmission };

// "Transmettre à un chef de projet": the director picks a project manager and
// may add a message. `mode`: a first transmission, the answer to a question
// (« Répondre et transmettre »), or after a refusal (« … à quelqu'un
// d'autre »).
export function TransmitDialog({
  projectId,
  people,
  mode,
  defaultAssigneeId,
}: {
  projectId: string;
  people: Array<{ personId: string; name: string }>;
  mode: "first" | "answer" | "reassign";
  defaultAssigneeId?: string;
}) {
  const t = fr.transmission;
  const [open, setOpen] = useState(false);
  const label = {
    first: t.panel.transmit,
    answer: t.panel.answer,
    reassign: t.panel.reassign,
  }[mode];
  const title = {
    first: t.dialog.title,
    answer: t.dialog.answerTitle,
    reassign: t.dialog.reassignTitle,
  }[mode];

  return (
    <>
      <Button size="lg" onClick={() => setOpen(true)}>
        <IconPaperPlane2 aria-hidden data-icon="inline-start" />
        {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent closeLabel={t.dialog.close}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          {/* Mounted per opening: every opening starts from a blank state. */}
          {open && (
            <TransmitForm
              projectId={projectId}
              people={people}
              defaultAssigneeId={defaultAssigneeId}
              onDone={() => setOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function TransmitForm({
  projectId,
  people,
  defaultAssigneeId,
  onDone,
}: {
  projectId: string;
  people: Array<{ personId: string; name: string }>;
  defaultAssigneeId?: string;
  onDone: () => void;
}) {
  const t = fr.transmission.dialog;
  const [state, action, pending] = useActionState(
    transmitProject,
    idleFormState,
  );
  const values = state.status === "error" ? (state.values ?? {}) : {};
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};

  useEffect(() => {
    if (state.status === "success") onDone();
    // onDone changes identity on every render of the parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <FormLayoutProvider layout="rows">
      <form action={action} noValidate className="flex flex-col gap-5">
        <input type="hidden" name="projectId" value={projectId} />
        <FormRows>
          <OptionSelect
            name="assigneePersonId"
            label={t.assignee}
            required
            placeholder={t.assigneePlaceholder}
            items={Object.fromEntries(people.map((p) => [p.personId, p.name]))}
            defaultValue={values.assigneePersonId || defaultAssigneeId || null}
            error={errors.assigneePersonId}
          />
          <TextareaField
            name="note"
            label={t.note}
            maxLength={5000}
            defaultValue={values.note ?? ""}
            error={errors.note}
          />
        </FormRows>
        {state.status === "error" && state.formError && (
          <FormMessage kind="error">{state.formError}</FormMessage>
        )}
        <DialogFormActions
          pending={pending}
          submitLabel={t.submit}
          pendingLabel={t.submitting}
          onCancel={onDone}
        />
      </form>
    </FormLayoutProvider>
  );
}
