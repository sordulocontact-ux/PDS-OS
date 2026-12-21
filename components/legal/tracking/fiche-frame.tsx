import { IconClipboard } from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { DocumentCard } from "@/components/ui/document-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { Tone } from "@/lib/ui/state-tones";
import { cn } from "@/lib/utils";

const fr = { legalDemarches };

/**
 * The card « Fiche de renseignements » of a person in « Accords » (proto
 * validé par Sacha le 17/12/2026, « Proposé v2 — cartes »): its state as a
 * pill after its name, then what the fiche asks now — the e-mail to send,
 * then its link in the e-mail's place, the answers to check —, all in this
 * one card. `folded`: validated, its answers behind the chevron. `flush`:
 * the body brings its own padding (the e-mail, the link's row).
 */
export function FicheFrame({
  badge,
  folded = false,
  flush = false,
  children,
}: {
  badge: { tone: Tone; label: string } | null;
  folded?: boolean;
  flush?: boolean;
  children: ReactNode;
}) {
  return (
    <DocumentCard
      name={fr.legalDemarches.cards.fiche}
      icon={IconClipboard}
      badge={
        badge && (
          <StatusBadge tone={badge.tone} size="sm">
            {badge.label}
          </StatusBadge>
        )
      }
      collapsible={folded}
      defaultOpen={!folded}
    >
      <div className={cn("flex min-w-0 flex-col gap-3", !flush && "p-3.5")}>
        {children}
      </div>
    </DocumentCard>
  );
}
