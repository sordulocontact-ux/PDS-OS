"use client";

import { useRef, useState } from "react";

import { FieldError, FormMessage } from "@/components/auth/form-message";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { fieldLabelClass } from "@/components/ui/form-layout";
import { FormDialog } from "@/components/ui/form-dialog";
import { Input } from "@/components/ui/input";
import { RequiredMark } from "@/components/ui/required-mark";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";

const t = marketingPlanche;

/** « Autre »: the one type that has no name of its own, asked before it is
 * added. */
export function OtherActionDialog({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
}) {
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={t.sheet.newTitle}
      closeLabel={dialogs.close}
      size="compact"
    >
      <NameForm onClose={onClose} onSubmit={onSubmit} />
    </FormDialog>
  );
}

function NameForm({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (name: string) => void;
}) {
  const [missing, setMissing] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const name = input.current?.value.trim() ?? "";
        setMissing(!name);
        if (!name) return input.current?.focus();
        onSubmit(name);
      }}
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="other-action-name" className={fieldLabelClass}>
          {t.sheet.name}
          <RequiredMark announce />
        </label>
        <Input
          ref={input}
          id="other-action-name"
          autoFocus
          maxLength={200}
          aria-invalid={missing || undefined}
          aria-describedby={missing ? "other-action-name-error" : undefined}
        />
        <FieldError id="other-action-name-error">
          {missing ? t.sheet.nameError : undefined}
        </FieldError>
      </div>
      {missing && (
        <FormMessage kind="error">{t.collective.missing}</FormMessage>
      )}
      <DialogFormActions
        pending={false}
        submitLabel={t.collective.submit}
        onCancel={onClose}
      />
    </form>
  );
}
