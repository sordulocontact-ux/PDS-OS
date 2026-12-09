"use client";

import { useState, useTransition } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { FileDetailsFields } from "@/components/catalog/files/file-details-fields";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRows } from "@/components/ui/form-row";
import { auth } from "@/lib/i18n/fr/auth";
import { updateCatalogFile } from "@/lib/catalog/file-actions";
import type { CatalogFile, FileOwner } from "@/lib/catalog/file-rules";
import { catalogFiles } from "@/lib/i18n/fr/catalog-files";

const fr = { auth, catalogFiles };

// "Modifier" a file: its name, category (moving it to another view) and
// precision. Closes once saved; the list refreshes from the server.
export function FileEditForm({
  owner,
  file,
  categories,
  onDone,
}: {
  owner: FileOwner;
  file: CatalogFile;
  // A scoped writer: only these categories are offered.
  categories?: readonly string[];
  onDone: () => void;
}) {
  const t = fr.catalogFiles;
  const [fileName, setFileName] = useState(file.fileName);
  const [category, setCategory] = useState(file.category);
  const [description, setDescription] = useState(file.description ?? "");
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setTried(true);
    if (fileName.trim() === "") return;
    setError(null);
    startTransition(async () => {
      const result = await updateCatalogFile({
        owner,
        fileId: file.id,
        fileName,
        category,
        description,
      });
      if (result.ok) onDone();
      else setError(result.error);
    });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <FormRows>
        <Field
          name="fileName"
          label={t.fields.name}
          autoComplete="off"
          maxLength={255}
          required
          error={
            tried && fileName.trim() === ""
              ? fr.auth.errors.required
              : undefined
          }
          value={fileName}
          disabled={pending}
          onChange={(event) => setFileName(event.target.value)}
        />
        <FileDetailsFields
          kind={owner.kind}
          category={category}
          onCategory={setCategory}
          description={description}
          onDescription={setDescription}
          disabled={pending}
          categories={categories}
        />
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.edit.submit}
        pendingLabel={t.edit.submitting}
        onCancel={onDone}
      />
    </form>
  );
}
