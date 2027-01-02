"use client";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Asks before an action that removes something from view. Without
// `onConfirm` it only explains (the action is not possible) and closes.
// Stays open while pending; the caller closes it on success, or passes the
// `error` to show when it failed.
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  cancelLabel,
  closeLabel,
  confirmLabel,
  pendingLabel,
  pending = false,
  destructive = false,
  error,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  cancelLabel: string;
  // Accessible name of the ✕ button.
  closeLabel: string;
  confirmLabel?: string;
  pendingLabel?: string;
  pending?: boolean;
  // Definitive action: full-ink button. Reversible ones stay default.
  destructive?: boolean;
  error?: string | null;
  onConfirm?: () => void;
  // A choice that goes with the action (a box ticked).
  children?: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={closeLabel} size="compact">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
        {error && <FormMessage kind="error">{error}</FormMessage>}
        {/* « Annuler » then the main button, on the right; the main one on
            top when stacked (DialogFormActions). */}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <Button
            type="button"
            variant={onConfirm ? "outline" : "default"}
            size="lg"
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel}
          </Button>
          {onConfirm && (
            <Button
              type="button"
              variant={destructive ? "destructive" : "default"}
              size="lg"
              disabled={pending}
              aria-busy={pending || undefined}
              onClick={onConfirm}
            >
              {pending ? pendingLabel : confirmLabel}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
