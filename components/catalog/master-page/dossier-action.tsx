"use client";

import { useState } from "react";

import { Button, buttonVariants, ButtonRoll } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { ViewLink } from "@/components/ui/view-link";
import type { SplitKind } from "@/lib/catalog/master/rules";
import { masterPage } from "@/lib/i18n/fr/master-page";

import { ContributorForm } from "./contributor-form";
import { SplitForm } from "./split-form";

const fr = { masterPage };

/** What a row of the dossier opens: the very dialog of the tab where the
 * piece is kept, or that tab when the work is done there. */
export type DossierActionTarget =
  | { kind: "field"; fieldId: string }
  | { kind: "contributor" }
  | { kind: "split"; splitKind: SplitKind; available: number }
  | { kind: "link"; href: string };

/**
 * A piece of the dossier filled where it is read (proto
 * `docs/protos/titre.html`): a new contributor, a new share; the codes and
 * the ℗ are typed in the dossier, so « Maintenant » puts the cursor in their
 * field; the declarations and the audio open their tab.
 * Used by the dossier's rows and by « Maintenant ».
 */
export function DossierAction({
  masterId,
  target,
  label,
  variant = "outline",
  size = "sm",
}: {
  masterId: string;
  target: DossierActionTarget;
  label: string;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm";
}) {
  const [open, setOpen] = useState(false);
  if (target.kind === "link")
    return (
      <ViewLink
        href={target.href}
        className={buttonVariants({ variant, size })}
      >
        <ButtonRoll>{label}</ButtonRoll>
      </ViewLink>
    );
  if (target.kind === "field")
    return (
      <Button
        variant={variant}
        size={size}
        onClick={() => {
          const field = document.getElementById(target.fieldId);
          field?.scrollIntoView({ block: "center" });
          field?.focus({ preventScroll: true });
        }}
      >
        {label}
      </Button>
    );

  const t = fr.masterPage;
  const close = () => setOpen(false);
  const dialog =
    target.kind === "contributor"
      ? {
          title: t.credits.addTitle,
          body: (
            <ContributorForm
              masterId={masterId}
              contributor={null}
              onDone={close}
              onCancel={close}
            />
          ),
        }
      : {
          title: t.splits.addTitle,
          body: (
            <SplitForm
              masterId={masterId}
              split={null}
              kind={target.splitKind}
              available={target.available}
              onDone={close}
              onCancel={close}
            />
          ),
        };

  return (
    <>
      <Button variant={variant} size={size} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={dialog.title}
        closeLabel={t.form.close}
      >
        {open && dialog.body}
      </FormDialog>
    </>
  );
}
