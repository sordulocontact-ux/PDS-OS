"use client";

import { FieldError } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { transferSheet } from "@/lib/design/actions/sheet-step";
import { designSteps } from "@/lib/i18n/fr/design-steps";

const fr = { designSteps };

const t = fr.designSteps.sheets;

/**
 * « Transférer en Production », kept for a sheet validated before its
 * validation sent it by itself (20261206100301): a project already running
 * is never moved without a gesture. Sending (SheetSend), deciding
 * (DesignDecision) and a new version (SheetMenu) have their own place.
 */
export function SheetActions({
  projectId,
  sheetId,
  title,
}: {
  projectId: string;
  sheetId: string;
  title: string;
}) {
  const { pending, error, run } = useWriteSubmit(() => undefined, "");
  return (
    <div className="flex flex-col gap-2 pt-2">
      <div>
        <Button
          disabled={pending}
          onClick={() => run(() => transferSheet({ projectId, sheetId, title }))}
        >
          {t.transfer}
        </Button>
      </div>
      <FieldError id={`sheet-${sheetId}-actions-error`}>
        {error ?? undefined}
      </FieldError>
    </div>
  );
}
