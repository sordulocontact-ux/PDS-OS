"use client";

import { FormDialog } from "@/components/ui/form-dialog";
import { dialogs } from "@/lib/i18n/fr/dialogs";

/** A form of the plan in the modal, opened by its section's own state. */
export function PlanDialog({
  open,
  onClose,
  title,
  children,
  size,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: "default" | "medium";
}) {
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={title}
      closeLabel={dialogs.close}
      size={size}
    >
      {open && children}
    </FormDialog>
  );
}
