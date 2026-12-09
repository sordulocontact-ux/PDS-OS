"use client";

import { IconFile } from "nucleo-sharp-essential";
import { useState, useTransition } from "react";
import { toast } from "@/components/ui/toast";

import { Field } from "@/components/auth/field";
import { TextareaField } from "@/components/auth/textarea-field";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FilePickField } from "@/components/ui/file-pick-field";
import { FormRows } from "@/components/ui/form-row";
import { importDesignBrief } from "@/lib/design/actions/import";
import { MAX_IMPORT_CHARS } from "@/lib/design/intentions";
import { conceptionWork } from "@/lib/i18n/fr/conception-work";

const fr = { conceptionWork };

/**
 * « Importer un brief existant »: a text written elsewhere, pasted or read
 * from a text file in the browser. Kept as a source; PO proposes the
 * intentions it reads there, each to confirm.
 */
export function ImportBriefDialog({ projectId }: { projectId: string }) {
  const t = fr.conceptionWork.import;
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [pending, startTransition] = useTransition();
  const tooLong = body.length > MAX_IMPORT_CHARS;

  const readFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      setBody(await file.text());
    } catch {
      toast.error(t.fileUnreadable);
    }
  };

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <IconFile aria-hidden />
        {t.open}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            setBody("");
            setFile(null);
          }
        }}
        title={t.dialogTitle}
        closeLabel={t.cancel}
        size="wide"
      >
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (tooLong) return;
            const title = String(new FormData(e.currentTarget).get("title"));
            startTransition(async () => {
              const result = await importDesignBrief(projectId, title, body);
              if (!result.ok) return void toast.error(result.error);
              if (result.count === null)
                toast.warning(result.quota ?? t.providerFailed);
              else toast.success(t.done(result.count));
              setOpen(false);
              setBody("");
              setFile(null);
            });
          }}
        >
          <FormRows>
            <Field
              id="design-import-title"
              name="title"
              label={t.titleLabel}
              required
              maxLength={200}
              placeholder={t.titlePlaceholder}
            />
            <TextareaField
              id="design-import-body"
              name="body"
              label={t.bodyLabel}
              required
              rows={10}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={t.bodyPlaceholder}
              hint={t.count(body.length, MAX_IMPORT_CHARS)}
              error={tooLong ? t.tooLong(MAX_IMPORT_CHARS) : undefined}
              className="max-h-[50dvh] min-h-48"
            />
            <FilePickField
              id="design-import-file"
              label={t.fileLabel}
              accept=".txt,.md,text/plain,text/markdown"
              file={file}
              chosenLabel={(name) => name}
              onFile={(next) => {
                setFile(next);
                void readFile(next);
              }}
            />
          </FormRows>
          <DialogFormActions
            pending={pending}
            submitLabel={t.submit}
            pendingLabel={t.submitting}
            onCancel={() => setOpen(false)}
          />
        </form>
      </FormDialog>
    </>
  );
}
