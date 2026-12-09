"use client";

import { fieldIcon } from "@/components/distribution/dossier/field-icon";
import {
  dossierAnchor,
  useDossierError,
} from "@/components/distribution/dossier/dossier-try";
import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { FactSlot } from "@/components/ui/fact-card";
import { ViewLink } from "@/components/ui/view-link";

/**
 * What the Préparation found missing, in its own place in the delivery
 * file (audit du 04/12/2026: the Préparation folded into the Dossier): a
 * dashed slot that says why in the source's words, and « Aller au
 * Catalogue » where it is given. Quiet until a sending was tried, then in
 * red (never before: D-G4).
 */
export function BlockerSlot({
  itemKey,
  label,
  detail,
  href,
  go,
  iconKey,
  canGo,
}: {
  itemKey: string;
  label: string;
  detail: string;
  href: string;
  // « Aller au Catalogue ».
  go: string;
  // The key its icon is chosen by (field-icon.ts).
  iconKey: string;
  // Whoever may correct it, or open the module: the link is shown.
  canGo: boolean;
}) {
  const error = useDossierError(`blocker:${itemKey}`);
  return (
    <FactSlot
      id={dossierAnchor(`blocker:${itemKey}`)}
      icon={fieldIcon(iconKey)}
      label={label}
      actionText=""
      emptyLabel={detail}
      error={error}
      action={
        canGo ? (
          <ViewLink
            href={href}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ButtonRoll>{go}</ButtonRoll>
          </ViewLink>
        ) : undefined
      }
    />
  );
}
