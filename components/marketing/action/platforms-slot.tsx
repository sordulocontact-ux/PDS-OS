"use client";

import { useState, type FormEvent } from "react";

import { IconMobile } from "@/components/icons/mobile";
import { FormMessage } from "@/components/auth/form-message";
import { ChipMultiChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FactSlot } from "@/components/ui/fact-card";
import { FormDialog } from "@/components/ui/form-dialog";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { PLATFORMS, type Platform } from "@/lib/design/sheet-fields";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import { setActionPlatforms } from "@/lib/marketing/actions/gestures";

const fr = { designSteps, dialogs, marketingActions };

const t = fr.marketingActions.publish;

/**
 * The platforms of a Fiche written before they were asked (Sacha,
 * 07/12/2026): an empty slot where the publication needs them, filled by
 * the project's owner in a modal; whoever only reads sees « À choisir ».
 */
export function PlatformsSlot({
  projectId,
  sheetId,
  canFill,
}: {
  projectId: string;
  sheetId: string | null;
  canFill: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<Platform[]>([]);
  const [missing, setMissing] = useState(false);
  const { pending, error, run } = useWriteSubmit(
    () => setOpen(false),
    t.platformsSaved,
  );
  const fill = canFill && sheetId !== null;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!chosen.length || !sheetId) return setMissing(true);
    run(() => setActionPlatforms(projectId, sheetId, chosen));
  }
  return (
    <>
      <FactSlot
        label={t.platforms}
        icon={IconMobile}
        actionText={t.choosePlatforms}
        emptyLabel={t.platformsEmpty}
        onClick={fill ? () => setOpen(true) : undefined}
      />
      {fill && (
        <FormDialog
          open={open}
          onOpenChange={setOpen}
          title={t.choosePlatforms}
          closeLabel={fr.dialogs.close}
        >
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <ChipMultiChoice
              name="platforms"
              legend={t.platforms}
              required
              options={PLATFORMS.map((p) => ({
                value: p,
                label: fr.designSteps.sheets.platformNames[p],
              }))}
              value={chosen}
              onChange={(next) => {
                setMissing(false);
                setChosen(next);
              }}
              error={missing ? t.platformsRequired : undefined}
            />
            {error && <FormMessage kind="error">{error}</FormMessage>}
            <DialogFormActions
              pending={pending}
              submitLabel={t.save}
              onCancel={() => setOpen(false)}
            />
          </form>
        </FormDialog>
      )}
    </>
  );
}
