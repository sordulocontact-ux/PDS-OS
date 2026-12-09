"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { submitSheetStep } from "@/lib/design/actions/sheet-step";
import type { SheetFieldKey } from "@/lib/design/sheet-model";
import { designSteps } from "@/lib/i18n/fr/design-steps";

import { useSheetErrors } from "./sheet-errors";

const fr = { designSteps };

const t = fr.designSteps.sheets;

/**
 * « Envoyer à Claire Morel » / « Renvoyer » under the Fiche's cards. Tried
 * with fields missing: each turns red in its place with its reason, « 5
 * manques : ils sont en rouge. » above the button, the focus on the first;
 * never before the first try, never a disabled button (rule 4 of the forms).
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
  const { show } = useSheetErrors();
  const [count, setCount] = useState(0);
  const { pending, error, run } = useWriteSubmit(undefined, "");
  const send = () => {
    if (missing.length > 0) {
      show(missing);
      setCount(missing.length);
      document
        .getElementById(`sheet-missing-${sheetId}-${missing[0]}`)
        ?.focus();
      return;
    }
    show([]);
    setCount(0);
    run(() => submitSheetStep({ projectId, sheetId }));
  };
  return (
    <div className="flex flex-col items-start gap-3 pt-2">
      {count > 0 && missing.length > 0 && (
        <FormMessage kind="error">{t.cards.missingCount(count)}</FormMessage>
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <Button aria-busy={pending || undefined} onClick={() => !pending && send()}>
        {label}
      </Button>
    </div>
  );
}
