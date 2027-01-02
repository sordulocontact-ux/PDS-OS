"use client";

import { ConfirmButton } from "@/components/ui/confirm-button";
import { productionMontage } from "@/lib/i18n/fr/production-montage";
import { saveEditor } from "@/lib/production/post/montage-actions";

const t = productionMontage.waiting;

/** « Changer de monteur », on the link's row: this edit leaves their page. */
export function ChangeEditor({
  projectId,
  sheetId,
  name,
}: {
  projectId: string;
  sheetId: string;
  name: string;
}) {
  return (
    <ConfirmButton
      label={t.change}
      variant="ghost"
      title={t.changeTitle}
      body={t.changeBody(name)}
      confirmLabel={t.change}
      pendingLabel={t.changing}
      done={t.changed}
      run={() => saveEditor({ projectId, sheetId, holder: "" })}
    />
  );
}
