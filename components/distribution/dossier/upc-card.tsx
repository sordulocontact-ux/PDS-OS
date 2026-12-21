"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { Button } from "@/components/ui/button";
import { FactCard } from "@/components/ui/fact-card";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { IconTag } from "nucleo-sharp-essential";
import type { ParamsData } from "@/lib/distribution/params-view";
import { setReleaseUpc } from "@/lib/distribution/upc-actions";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distributionJourney };

const t = fr.distributionJourney.upc;
const doc = fr.distributionJourney.doc;

/**
 * The release's UPC as a card of the delivery file: given by The Orchard at
 * the deposit, so it stays editable once the dossier is sent (never blocks
 * it). Without one, it waits behind « + UPC » (`startOpen`: opened from
 * there). The code checks it (12 or 13 digits, its check digit) and says
 * why in red.
 */
export function UpcCard({
  data,
  startOpen = false,
}: {
  data: ParamsData;
  startOpen?: boolean;
}) {
  const [open, setOpen] = useState(startOpen);
  const [value, setValue] = useState(data.upc ?? "");
  const submit = useWriteSubmit(() => setOpen(false), t.saved);
  if (open && data.upcEditable)
    return (
      <form
        noValidate
        className="flex min-w-0 flex-col gap-3 rounded-xl border border-[color:var(--selection-border)] bg-card p-4"
        onSubmit={(e) => {
          e.preventDefault();
          submit.run(() =>
            setReleaseUpc(
              data.projectId,
              value.trim(),
              data.releaseId ?? undefined,
            ),
          );
        }}
      >
        <Field
          name="upc"
          label={doc.upc}
          inputMode="numeric"
          autoFocus
          placeholder={doc.upcPlaceholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          error={submit.error ?? undefined}
        />
        <div className="flex flex-wrap justify-end gap-2">
          {data.upc && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              {fr.distributionJourney.params.cancel}
            </Button>
          )}
          <Button type="submit" size="sm" disabled={submit.pending}>
            {fr.distributionJourney.params.save}
          </Button>
        </div>
      </form>
    );
  if (!data.upc) return null;
  return (
    <FactCard
      icon={IconTag}
      label={doc.upc}
      value={data.upc}
      onClick={data.upcEditable ? () => setOpen(true) : undefined}
      actionLabel={doc.changeOf(doc.upc)}
    />
  );
}
