"use client";

import { FormMessage } from "@/components/auth/form-message";
import { goToField } from "@/components/shell/journey/go-to-field";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { submitSheetStep } from "@/lib/design/actions/sheet-step";
import type { SheetFieldKey } from "@/lib/design/sheet-model";
import { designSteps } from "@/lib/i18n/fr/design-steps";

import { sheetFieldId, useSheetErrors } from "./sheet-errors";

const fr = { designSteps };

const t = fr.designSteps.sheets;

/**
 * « Envoyer à Claire Morel » / « Renvoyer » under the Fiche. Tried with
 * fields missing: each turns red in its place with its reason, « 5 manques :
 * ils sont en rouge. » above the button, the focus on the first; never before
 * the first try, never a disabled button (rule 4 of the forms). The count
 * goes down as they are filled. A field left by this very click is being
 * saved: it does not count, the server checks what it receives.
 */
export function SheetSend({
  projectId,
  sheetId,
  label,
  missing,
}: {
  projectId: string;
  sheetId: string;
  label: string;
  missing: SheetFieldKey[];
}) {
  const { tried, setTried, saving } = useSheetErrors();
  const { pending, error, run } = useWriteSubmit(undefined, "");
  const send = () => {
    const lacking = missing.filter((key) => !saving.current.has(key));
    if (lacking.length > 0) {
      setTried(true);
      goToField(sheetFieldId(sheetId, lacking[0]));
      return;
    }
    run(() => submitSheetStep({ projectId, sheetId }));
  };
  return (
    <div className="flex flex-col items-start gap-3 pt-2">
      {tried && missing.length > 0 && (
        <FormMessage kind="error">
          {t.cards.missingCount(missing.length)}
        </FormMessage>
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <Button
        aria-busy={pending || undefined}
        onClick={() => !pending && send()}
      >
        {label}
      </Button>
    </div>
  );
}
