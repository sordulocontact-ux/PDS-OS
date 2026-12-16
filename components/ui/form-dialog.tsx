"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormLayoutProvider, type FormLayout } from "@/components/ui/form-layout";

// A form in the design system's modal (bottom sheet on phones). The body is
// mounted per opening only: a form always starts from the saved values.
// Its fields are laid out for a modal (`rows`, FormLayoutProvider): the
// label above in grey, each field on the whole width (Sacha 01/12/2026,
// proto « Toutes les modales », replacing the label on the left of 30/11),
// yes / no in segments, no section card; the record's sheet, which is read,
// keeps its facts label on the left.
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  trigger,
  size = "default",
  layout,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  // Only when it says something the title does not.
  description?: string;
  // Accessible name of the ✕ button.
  closeLabel: string;
  // A DialogTrigger, when the modal opens from its own button.
  trigger?: React.ReactNode;
  // `wide`: a longer form laid out wider rather than taller.
  // `medium`: one column with room to breathe (a contact of the Réseau, a
  // feedback). `document`: a document read beside its form. `compact`: a
  // confirmation or one reason, in the centred modal.
  size?: "compact" | "default" | "medium" | "wide" | "document";
  // `stack` beside a document (the page's labels); a modal's by default.
  layout?: FormLayout;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger}
      <DialogContent
        closeLabel={closeLabel}
        size={size}
        className={
          size === "wide"
            ? "sm:max-w-[var(--dialog-width-wide)]"
            : size === "medium"
              ? "sm:max-w-[var(--dialog-width-medium)]"
              : size === "document"
                ? "sm:max-w-[var(--dialog-width-viewer)]"
                : undefined
        }
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {/* Its form's submit stops here: drawn in a portal inside another
            form (« Ajouter au Réseau » from « Nouveau deal »), React would
            carry it up to that form, whose own submit cancelled it (UX tests
            of 22 and 24/11/2026). */}
        {open && (
          <div
            className="flex flex-col gap-6"
            onSubmit={(event) => event.stopPropagation()}
          >
            <FormLayoutProvider
              layout={layout ?? "rows"}
            >
              {children}
            </FormLayoutProvider>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
