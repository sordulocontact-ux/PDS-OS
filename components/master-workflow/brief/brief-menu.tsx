"use client";

import { IconPhone } from "nucleo-sharp-essential";
import { useEffect } from "react";

import { IconDownload } from "@/components/icons";
import { ModuleMenu } from "@/components/shell/module/module-menu";
import { downloadPdf } from "@/components/ui/pdf-export-button";
import { toast } from "@/components/ui/toast";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { startBrief } from "@/lib/master-workflow/brief-fact-actions";

const fr = { masterBrief };

const t = fr.masterBrief;

/**
 * The Brief's side gestures, in the header's « ⋯ » only (Sacha,
 * 09/12/2026: no row of buttons under the frieze): « Préparer un échange »
 * (the common call form opens in the step) and « Télécharger le PDF », the
 * latter once the Brief is recorded, never a draft the engineers could
 * receive without its direction.
 */
export function BriefMenu({
  projectId,
  canPrepare,
  pdf,
}: {
  projectId: string;
  canPrepare: boolean;
  // The recorded Brief's file; null while it is not recorded.
  pdf: { href: string; fileName: string } | null;
}) {
  const submit = useWriteSubmit(undefined, t.cards.exchangeStarted);
  // No form to keep the refusal beside: said in a toast.
  const { error } = submit;
  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);
  if (!canPrepare && !pdf) return null;
  return (
    <ModuleMenu
      menuKey="master-brief"
      order={1}
      label={t.cards.more}
      actions={[
        ...(canPrepare
          ? [
              {
                key: "prepare-exchange",
                label: t.cards.prepareExchange,
                icon: IconPhone,
                onSelect: () =>
                  submit.run(() => startBrief(projectId, "exchange")),
              },
            ]
          : []),
        ...(pdf
          ? [
              {
                key: "pdf",
                label: t.pdf.export,
                icon: IconDownload,
                onSelect: () => {
                  toast.message(t.pdf.exporting);
                  void downloadPdf(pdf.href, pdf.fileName, t.pdf.failed);
                },
              },
            ]
          : []),
      ]}
    />
  );
}
