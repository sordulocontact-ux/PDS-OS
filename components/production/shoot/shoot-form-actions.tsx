"use client";

import { FormMessage } from "@/components/auth/form-message";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";

/** The error, then the main button and « Annuler » (DialogFormActions), at
 * the bottom of a shoot dialog. */
export function ShootFormActions({
  pending,
  error,
  submitLabel,
  onCancel,
}: {
  pending: boolean;
  error: string | null;
  submitLabel: string;
  onCancel: () => void;
}) {
  return (
    <>
      <FormMessage kind="error">{error}</FormMessage>
      <DialogFormActions
        pending={pending}
        submitLabel={submitLabel}
        onCancel={onCancel}
      />
    </>
  );
}
