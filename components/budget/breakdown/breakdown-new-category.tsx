"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { DialogButton } from "@/components/ui/dialog-button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { addCategory } from "@/lib/budget/breakdown-actions";
import { budgetBreakdown } from "@/lib/i18n/fr/budget-breakdown";

const fr = { budgetBreakdown };

/** « Ajouter une catégorie », and « Partir de zéro » of a budget not cut. */
export function NewCategoryButton({
  projectId,
  label,
  size = "sm",
}: {
  projectId: string;
  label?: string;
  size?: "sm" | "lg";
}) {
  const t = fr.budgetBreakdown.category;
  return (
    <DialogButton
      label={label ?? t.add}
      icon={label ? undefined : IconPlus}
      title={t.addTitle}
      size={size}
      compact
    >
      {(close) => <NewCategoryForm projectId={projectId} onDone={close} />}
    </DialogButton>
  );
}

function NewCategoryForm({
  projectId,
  onDone,
}: {
  projectId: string;
  onDone: () => void;
}) {
  const t = fr.budgetBreakdown;
  const [name, setName] = useState("");
  const [tried, setTried] = useState(false);
  const submit = useWriteSubmit(onDone, "");
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (name.trim()) submit.run(() => addCategory(projectId, name));
      }}
    >
      <Field
        name="category-name"
        label={t.category.name}
        aria-required
        autoFocus
        autoComplete="off"
        maxLength={120}
        value={name}
        error={tried && !name.trim() ? t.errors.name : undefined}
        onChange={(e) => setName(e.target.value)}
      />
      {submit.error && <FormMessage kind="error">{submit.error}</FormMessage>}
      <DialogFormActions
        pending={submit.pending}
        submitLabel={t.category.save}
        onCancel={onDone}
      />
    </form>
  );
}
