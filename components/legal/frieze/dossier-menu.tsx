"use client";

import { IconPenWriting2 } from "nucleo-sharp-essential";

import { ModuleMenu } from "@/components/shell/module/module-menu";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";

const fr = { legalCollective };

/**
 * A confirmed Dossier's answers, changed from the header's « ⋯ » (Sacha,
 * 17/12/2026: its Questions and Confirmation left the frieze once done,
 * « ça sert à rien »): a composer forgotten is still added there.
 */
export function DossierMenu({
  href,
  collective,
}: {
  // The Questions step's page.
  href: string;
  collective: boolean;
}) {
  const t = fr.legalCollective.dossierMenu;
  return (
    <ModuleMenu
      menuKey="legal-dossier"
      order={1}
      label={t.label}
      actions={[
        {
          key: "questions",
          label: collective ? t.sons : t.own,
          icon: IconPenWriting2,
          href,
        },
      ]}
    />
  );
}
