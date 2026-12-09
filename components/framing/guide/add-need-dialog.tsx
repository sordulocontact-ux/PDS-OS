"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { OptionSelect } from "@/components/framing/option-select";
import { Button } from "@/components/ui/button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { FormRow, FormRows } from "@/components/ui/form-row";
import { framing } from "@/lib/i18n/fr/framing";
import { framingGuide } from "@/lib/i18n/fr/framing-guide";

const fr = { framing, framingGuide };

type Family = keyof typeof fr.framing.needs.families;

/**
 * "Ajouter un besoin": one outside the chips, with its family. It joins the
 * selection on screen; nothing is saved before "Confirmer cette sélection".
 */
export function AddNeedDialog({
  onAdd,
  disabled,
}: {
  onAdd: (label: string, family: Family) => void;
  disabled?: boolean;
}) {
  const t = fr.framingGuide.needs;
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [family, setFamily] = useState<Family>("creation_content");

  return (
    <>
      <Button
        size="lg"
        variant="outline"
        disabled={disabled}
        onClick={() => {
          setLabel("");
          setOpen(true);
        }}
      >
        {t.add}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.add}
        closeLabel={fr.framingGuide.close}
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (label.trim() === "") return;
            onAdd(label.trim(), family);
            setOpen(false);
          }}
        >
          <FormRows>
            <Field
              id="add-need-label"
              name="label"
              label={t.label}
              aria-required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              autoFocus
            />
            <FormRow label={t.family} htmlFor="add-need-family" required>
              <OptionSelect
                id="add-need-family"
                required
                label={t.family}
                options={fr.framing.needs.families}
                value={family}
                onChange={(v) => setFamily(v as Family)}
                fill
              />
            </FormRow>
          </FormRows>
          <DialogFormActions
            pending={false}
            submitLabel={t.add}
            onCancel={() => setOpen(false)}
          />
        </form>
      </FormDialog>
    </>
  );
}
