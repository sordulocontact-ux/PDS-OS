"use client";

import { IconCircleInfo } from "nucleo-sharp-essential";

import { DialogButton } from "@/components/ui/dialog-button";

/**
 * « Informations » beside a page's title, a quiet secondary action: what
 * the page is about, read in the side panel, rendered by the page (a
 * project's overview, retour d'Akili du 05/11/2026; a deal, Sacha
 * 23/11/2026). Client, for its icon.
 */
export function InfoButton({
  label,
  title,
  description,
  iconOnly = false,
  children,
}: {
  label: string;
  // The ⓘ alone, its label in the tooltip (a choice's consequence, Master's
  // Source, audit du 04/12/2026).
  iconOnly?: boolean;
  title: string;
  // A phrase under the title only when it changes what one does (DESIGN.md,
  // « Texte à l'écran »).
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <DialogButton
      label={label}
      icon={IconCircleInfo}
      iconOnly={iconOnly}
      title={title}
      description={description}
    >
      {children}
    </DialogButton>
  );
}
