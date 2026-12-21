"use client";

import { IconCircleInfo } from "nucleo-sharp-essential";

import { Button } from "@/components/ui/button";
import { DialogButton } from "@/components/ui/dialog-button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/**
 * « Informations » beside a page's title, a quiet secondary action: what
 * the page is about, read in the side panel, rendered by the page (a
 * project's overview, retour d'Akili du 05/11/2026; a deal, Sacha
 * 23/11/2026). Client, for its icon.
 *
 * `iconOnly` is not a panel but a bubble: the ⓘ of a choice, its few lines
 * shown on hover or focus and on click (Sacha, 21/12/2026: « ça ne devrait
 * pas être une modale, c'est le bouton information »).
 */
export function InfoButton({
  label,
  title,
  description,
  iconOnly = false,
  children,
}: {
  label: string;
  // The ⓘ alone, a bubble (a choice's consequence, Master's Source, audit du
  // 04/12/2026).
  iconOnly?: boolean;
  // The panel's title; not shown by the bubble.
  title: string;
  // A phrase under the title only when it changes what one does (DESIGN.md,
  // « Texte à l'écran »).
  description?: string;
  children: React.ReactNode;
}) {
  if (iconOnly) {
    return (
      <Popover>
        <PopoverTrigger
          openOnHover
          delay={150}
          render={
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={label}
              className="relative z-10"
            />
          }
        >
          <IconCircleInfo aria-hidden />
        </PopoverTrigger>
        <PopoverContent side="top" align="end">
          <div className="space-y-2 px-3.5 py-3 text-sm text-popover-foreground">
            {children}
          </div>
        </PopoverContent>
      </Popover>
    );
  }
  return (
    <DialogButton
      label={label}
      icon={IconCircleInfo}
      title={title}
      description={description}
    >
      {children}
    </DialogButton>
  );
}
