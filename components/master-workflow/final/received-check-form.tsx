"use client";

import { useEffect, useId, useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { PersonPickerField } from "@/components/network/person-picker-field";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { listSessionEngineers } from "@/lib/catalog/master/engineer-actions";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import { network } from "@/lib/i18n/fr/network";
import { checkReceivedMaster } from "@/lib/master-workflow/title-start-actions";
import type { RankedPerson } from "@/lib/network/ranked-people";

import { ReopenStepButton } from "./reopen-step-button";

const fr = { masterReceived, network };

const t = fr.masterReceived.check;

type Credit = { contactId: string | null; name: string } | null;

/**
 * « Contrôler le master final reçu » (subject 12), once the file above was
 * listened to: « Qui a mixé ? » and « Qui a masterisé ? » for the credits
 * only (no task; what the title's credits know is filled in), then
 * « Valider le master final ». « Rouvrir une étape » beside it.
 */
export function ReceivedCheckForm({
  projectId,
  masterId,
  fileId,
  mixedBy,
  masteredBy,
}: {
  projectId: string;
  masterId: string;
  fileId: string;
  mixedBy: Credit;
  masteredBy: Credit;
}) {
  const [options, setOptions] = useState<RankedPerson[] | null>(null);
  const [mix, setMix] = useState<Credit>(mixedBy);
  const [mastering, setMastering] = useState<Credit>(masteredBy);
  const submit = useWriteSubmit(undefined, t.done);
  const formId = useId();

  useEffect(() => {
    let live = true;
    listSessionEngineers(masterId).then(
      (data) => live && setOptions(data.options),
    );
    return () => {
      live = false;
    };
  }, [masterId]);

  const load = async (fresh?: boolean) =>
    fresh || !options
      ? (await listSessionEngineers(masterId)).options
      : options;
  const pick =
    (set: (credit: Credit) => void) =>
    (option: RankedPerson | null, name: string) =>
      set(name.trim() ? { contactId: option?.id ?? null, name } : null);

  return (
    <div className="flex flex-col gap-5">
      <form
        id={formId}
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          submit.run(() =>
            checkReceivedMaster({
              projectId,
              masterId,
              fileId,
              mix,
              mastering,
            }),
          );
        }}
      >
        {options === null ? (
          <p className="text-body-sm text-[color:var(--text-secondary)]">
            {fr.network.picker.loading}
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            <PersonPickerField<RankedPerson>
              refName={`mixRef-${masterId}`}
              nameName={`mixName-${masterId}`}
              legend={t.mixedBy}
              load={load}
              defaultRef={mixedBy?.contactId ?? null}
              defaultName={mixedBy?.name ?? null}
              createRoles={["engineer"]}
              refOfContact={(id) => id}
              onPick={pick(setMix)}
            />
            <PersonPickerField<RankedPerson>
              refName={`masteringRef-${masterId}`}
              nameName={`masteringName-${masterId}`}
              legend={t.masteredBy}
              load={load}
              defaultRef={masteredBy?.contactId ?? null}
              defaultName={masteredBy?.name ?? null}
              createRoles={["engineer"]}
              refOfContact={(id) => id}
              onPick={pick(setMastering)}
            />
          </div>
        )}
        <FormMessage kind="error">{submit.error}</FormMessage>
      </form>
      {/* Outside the form: the reopening dialog's own form must not submit
          this one (React events bubble through the portal). */}
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          form={formId}
          disabled={submit.pending}
          aria-busy={submit.pending || undefined}
        >
          {submit.pending ? t.submitting : t.submit}
        </Button>
        <ReopenStepButton
          projectId={projectId}
          masterId={masterId}
          size="default"
        />
      </div>
    </div>
  );
}
