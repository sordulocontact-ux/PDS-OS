"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { IconChevronDown } from "nucleo-sharp-essential";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { cn } from "@/lib/utils";

const t = dialogs.document;

// The form's column from `lg`: 22 rem is the contract's; a Finance form is
// denser and takes a little more.
const formColumnVariants = cva(
  "flex min-w-0 flex-col lg:shrink-0 lg:overflow-y-auto",
  {
    variants: {
      formWidth: { default: "lg:w-[22rem]", wide: "lg:w-[26rem]" },
    },
    defaultVariants: { formWidth: "default" },
  },
);

/**
 * « Le document à gauche, le formulaire à droite » (docs/DESIGN.md § 3, the
 * deposit of a contract, then an invoice or a receipt): from `lg` two columns
 * as tall as the modal allows, the document filling its half
 * (`DocumentPreview`), the form scrolling in its own column on the right.
 * No horizontal scroll below `lg`:
 * - `mobile="collapsible"` (default): the document comes above the form,
 *   folded behind « Voir le document » / « Masquer le document » (`showLabel`
 *   / `hideLabel`: « Voir la facture »…), so the fields are first on a small
 *   screen;
 * - `mobile="below"`: no fold, the form first and the document under it, its
 *   height at least 60 vh (the contract's, kept as it was).
 */
export function DocumentSplit({
  document,
  children,
  formWidth = "default",
  mobile = "collapsible",
  showLabel = t.show,
  hideLabel = t.hide,
  className,
}: {
  // The document: a `DocumentPreview`, or the contract's own sheet.
  document: React.ReactNode;
  // The form.
  children: React.ReactNode;
  formWidth?: VariantProps<typeof formColumnVariants>["formWidth"];
  mobile?: "collapsible" | "below";
  showLabel?: string;
  hideLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const below = mobile === "below";

  const form = (
    <div className={formColumnVariants({ formWidth })}>{children}</div>
  );

  return (
    <div
      className={cn(
        "flex flex-col gap-6 lg:h-[calc(100dvh-8.5rem)]",
        below ? "lg:flex-row-reverse" : "lg:flex-row",
        className,
      )}
    >
      {below ? (
        <>
          {form}
          <div className="flex min-h-[60vh] min-w-0 flex-1 lg:min-h-0">
            {document}
          </div>
        </>
      ) : (
        <>
          <div className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:flex-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start lg:hidden"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? hideLabel : showLabel}
              <IconChevronDown
                aria-hidden
                className={cn("transition-transform", open && "rotate-180")}
              />
            </Button>
            <div
              id={panelId}
              className={cn(
                "min-w-0 lg:min-h-0 lg:flex-1",
                open ? "flex h-[60vh] lg:h-auto" : "hidden lg:flex",
              )}
            >
              {document}
            </div>
          </div>
          {form}
        </>
      )}
    </div>
  );
}
