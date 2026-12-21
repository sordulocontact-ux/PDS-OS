import { IconPenWriting2 } from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { DocumentCard } from "@/components/ui/document-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { Tone } from "@/lib/ui/state-tones";

const fr = { legalDemarches };

/**
 * The person's Contrat card in « Accords » while there is no contract to
 * read yet (proto validé par Sacha le 17/12/2026): its state as a pill
 * (« Après la fiche », « Modèle à choisir »), the agreement as decided
 * under its name, its « ⋯ » on the right and, when it is the gesture of the
 * moment, « Choisir le modèle du contrat » in its body. Same frame as the
 * Fiche's and the Deal's (`DocumentCard`).
 */
export function ContractWaitCard({
  badge,
  line,
  menu,
  children,
}: {
  badge: { tone: Tone; label: string };
  // The agreement (« Licence instrumentale, 1 200 € HT »), or why none.
  line?: ReactNode;
  menu?: ReactNode;
  // The gesture of the moment (the template to choose or to validate).
  children?: ReactNode;
}) {
  return (
    <DocumentCard
      name={fr.legalDemarches.cards.contract}
      icon={IconPenWriting2}
      badge={
        <StatusBadge tone={badge.tone} size="sm">
          {badge.label}
        </StatusBadge>
      }
      line={line}
      action={menu && <span className="ml-auto flex">{menu}</span>}
    >
      {children && (
        <div className="flex min-w-0 flex-col items-start gap-3 p-3.5">
          {children}
        </div>
      )}
    </DocumentCard>
  );
}
