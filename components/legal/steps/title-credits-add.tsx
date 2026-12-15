"use client";

import { useState } from "react";

import { ContributorForm } from "@/components/catalog/master-page/contributor-form";
import { useLegalAction } from "@/components/legal/use-legal-action";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { masterPage } from "@/lib/i18n/fr/master-page";
import { addLegalPlanItems } from "@/lib/legal/plan/actions";
import { CREATOR_ROLES } from "@/lib/legal/plan/proposal-titles";

const fr = { legalDemarches, masterPage };

/**
 * « Ajouter un compositeur ou un auteur »: the Catalogue's own credit form
 * (`ContributorForm`, the same action) in a dialog, so crediting a title
 * never leaves the Juridique (Ibé, 09/12/2026, B3). Once saved, the title's
 * démarches join the launched plan at once (`addLegalPlanItems`, as
 * attaching a title does) and the page reads the journey again: the step
 * gives way to the title's next one, never to « Ajouter au plan ».
 */
export function TitleCreditsAdd({
  projectId,
  masterId,
}: {
  projectId: string;
  masterId: string;
}) {
  const [open, setOpen] = useState(false);
  const { pending, run } = useLegalAction({ refresh: true });
  const t = fr.legalDemarches.titleCredits;
  return (
    <>
      <Button
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={() => setOpen(true)}
      >
        {t.add}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.add}
        closeLabel={fr.masterPage.form.close}
      >
        {open && (
          <ContributorForm
            masterId={masterId}
            contributor={null}
            roles={CREATOR_ROLES}
            initial={{ name: null, role: "composer" }}
            onDone={() => {
              setOpen(false);
              run(() => addLegalPlanItems(projectId, masterId));
            }}
            onCancel={() => setOpen(false)}
          />
        )}
      </FormDialog>
    </>
  );
}
