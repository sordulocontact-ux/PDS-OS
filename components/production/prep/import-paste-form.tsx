"use client";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRows } from "@/components/ui/form-row";
import { productionImport } from "@/lib/i18n/fr/production-import";
import { MAX_IMPORT_TEXT } from "@/lib/production/import-proposal";

const fr = { productionImport };

/** The pasted organisation, then « Proposer ». Kept in the dialog only. */
export function ImportPasteForm({
  text,
  onTextChange,
  pending,
  error,
  onSubmit,
  onCancel,
}: {
  text: string;
  onTextChange: (text: string) => void;
  pending: boolean;
  error: string | null;
  onSubmit: () => void;
  onCancel: () => void;
}) {
  const t = fr.productionImport;
  const tooLong = text.length > MAX_IMPORT_TEXT;
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!tooLong && text.trim()) onSubmit();
      }}
    >
      <FormRows>
        <TextareaField
          id="production-import-text"
          name="text"
          label={t.bodyLabel}
          required
          rows={10}
          value={text}
          disabled={pending}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder={t.bodyPlaceholder}
          hint={t.count(text.length, MAX_IMPORT_TEXT)}
          error={tooLong ? t.tooLong(MAX_IMPORT_TEXT) : undefined}
          className="max-h-[50dvh] min-h-48"
        />
      </FormRows>
      <FormMessage kind="error">{error}</FormMessage>
      <DialogFormActions
        pending={pending}
        submitLabel={t.propose}
        pendingLabel={t.proposing}
        onCancel={onCancel}
      />
    </form>
  );
}
