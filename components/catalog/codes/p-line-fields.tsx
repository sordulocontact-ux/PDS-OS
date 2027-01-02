"use client";

import { FieldError } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { SavedInput } from "@/components/ui/saved-input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { P_LINE_HOLDER_ID } from "@/lib/catalog/master/codes";
import { savePLine } from "@/lib/catalog/master/codes-actions";
import { confirmMasterRights } from "@/lib/catalog/master/rights-actions";
import type { MasterRights } from "@/lib/catalog/master/rules";
import { masterPage } from "@/lib/i18n/fr/master-page";

const fr = { masterPage };

/**
 * The ℗ of a title in its two fields, holder and year, each saved alone.
 * While there is no holder, the one its master split proposes is already
 * written (its row says from where): « Confirmer » keeps it and holds the
 * mention for checked, as it does for one typed since. Gone once confirmed;
 * a change brings it back (trigger).
 */
export function PLineFields({
  masterId,
  rights,
  proposed,
}: {
  masterId: string;
  rights: MasterRights;
  proposed: string | null;
}) {
  const t = fr.masterPage;
  const d = t.overview.dossier;
  const { pending, error, run } = useWriteSubmit(
    undefined,
    t.rights.confirmDone,
  );
  const holder = rights.rightsHolder ?? proposed ?? "";
  const year = rights.rightsYear ? String(rights.rightsYear) : "";
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-start gap-2">
        <div className="flex min-w-40 flex-1">
          <SavedInput
            id={P_LINE_HOLDER_ID}
            label={t.rights.fields.rightsHolder}
            value={holder}
            maxLength={200}
            doneMessage={d.pLineSaved}
            onSave={(text) => savePLine({ masterId, holder: text })}
          />
        </div>
        <div className="flex w-24">
          <SavedInput
            id="p-line-year"
            label={t.rights.fields.rightsYear}
            value={year}
            placeholder={d.year}
            inputMode="numeric"
            maxLength={4}
            doneMessage={d.pLineSaved}
            onSave={(text) => savePLine({ masterId, year: text })}
          />
        </div>
        {holder && !rights.confirmedAt && (
          <Button
            variant="outline"
            className="h-10"
            disabled={pending}
            onClick={() =>
              run(async () => {
                if (!rights.rightsHolder) {
                  const kept = await savePLine({ masterId, holder });
                  if (!kept.ok) return kept;
                }
                return confirmMasterRights(masterId);
              })
            }
          >
            {d.confirm}
          </Button>
        )}
      </div>
      <FieldError id="p-line-refusal">{error ?? undefined}</FieldError>
    </div>
  );
}
