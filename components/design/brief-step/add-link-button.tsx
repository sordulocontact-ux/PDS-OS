"use client";

import { useState, type FormEvent } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { addLinkReference } from "@/lib/design/actions/reference-links";
import { DIRECTION_TARGET } from "@/lib/design/reference-rules";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { designSteps, dialogs };

const t = fr.designSteps.creativeBrief;
const form = fr.designSteps.references.form;

/** « Ajouter un lien »: a reference that is a page (a video, a board). Named
 * after its site when no title is given. */
export function AddLinkButton({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const { pending, error, run } = useWriteSubmit(
    () => setOpen(false),
    t.refsAdded(1),
  );
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const url = String(data.get("url") ?? "").trim();
    if (!/^https:\/\/\S+$/.test(url) || !URL.canParse(url))
      return setInvalid(true);
    const title =
      String(data.get("title") ?? "").trim() ||
      new URL(url).hostname.replace(/^www\./, "");
    run(() =>
      addLinkReference({
        projectId,
        url,
        title,
        note: "",
        targets: [DIRECTION_TARGET],
        type: "reference",
        usage: "to_check",
      }),
    );
  };
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setInvalid(false);
          setOpen(true);
        }}
      >
        {t.addLink}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.addLink}
        closeLabel={fr.dialogs.close}
      >
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <Field
            name="url"
            label={t.link}
            inputMode="url"
            placeholder={form.linkPlaceholder}
            maxLength={2000}
            required
            autoFocus
            error={invalid ? form.errors.link : undefined}
          />
          <Field name="title" label={form.title} maxLength={200} />
          <FormMessage kind="error">{error}</FormMessage>
          <DialogFormActions
            pending={pending}
            submitLabel={t.addLink}
            onCancel={() => setOpen(false)}
          />
        </form>
      </FormDialog>
    </>
  );
}
