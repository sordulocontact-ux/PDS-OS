"use client";

import { useState } from "react";

import { ContributorForm } from "@/components/catalog/master-page/contributor-form";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { masterPage } from "@/lib/i18n/fr/master-page";
import { CREATOR_ROLES } from "@/lib/legal/plan/proposal-titles";

const fr = { legalDemarches, masterPage };

/**
 * « Ajouter un compositeur ou un auteur »: the Catalogue's own credit form
 * (`ContributorForm`, the same action) in a dialog, so crediting a title
 * never leaves the Juridique (Ibé, 09/12/2026, B3). Once saved, the title's
 * démarches join the launched plan (`saveContributor`) and the step gives
 * way to the title's next one.
 */
export function TitleCreditsAdd({
  masterId,
  secondary = false,
}: {
  masterId: string;
  // A declared person is proposed above: typing one is the other way.
  secondary?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const t = fr.legalDemarches.titleCredits;
  return (
    <>
      <Button
        variant={secondary ? "outline" : "default"}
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
            onDone={() => setOpen(false)}
            onCancel={() => setOpen(false)}
          />
        )}
      </FormDialog>
    </>
  );
}
