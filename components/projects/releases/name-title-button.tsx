"use client";

import { useState } from "react";

import { TitleNameField } from "@/components/projects/titles/title-name-field";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { collectiveReleases } from "@/lib/i18n/fr/collective-releases";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { projectTitles } from "@/lib/i18n/fr/project-titles";

const fr = { collectiveReleases, dialogs, projectTitles };

/** « Nommer le titre » under a release still under a provisional name: its
 * field in a modal, as the titles' rows. Who cannot name it reads which. */
export function NameTitleButton({
  projectId,
  titleId,
  label,
  named,
  canName,
}: {
  projectId: string;
  titleId: string;
  label: string;
  // The button names the title (a compilation has several).
  named: boolean;
  canName: boolean;
}) {
  const t = fr.projectTitles;
  const words = fr.collectiveReleases;
  const [open, setOpen] = useState(false);
  if (!canName)
    return (
      <span className="text-[length:var(--type-caption)] text-[color:var(--tone-warning-fg)]">
        {words.provisional(label)}
      </span>
    );
  return (
    <>
      {/* Above the row's stretched link. */}
      <Button
        variant="link"
        size="sm"
        className="relative z-10 h-auto self-start p-0"
        onClick={() => setOpen(true)}
      >
        {named ? words.nameTitle(label) : t.naming.todo}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.recap.name.title(label)}
        closeLabel={fr.dialogs.close}
      >
        {open && (
          <TitleNameField
            projectId={projectId}
            titleId={titleId}
            required
            submitLabel={t.naming.submit}
            done={t.naming.named}
            onDone={() => setOpen(false)}
            autoFocus
          />
        )}
      </FormDialog>
    </>
  );
}
