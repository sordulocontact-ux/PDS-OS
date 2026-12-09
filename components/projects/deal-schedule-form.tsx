"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import { daysBetween, shiftDay } from "@/lib/projects/deal-schedule";
import {
  setProjectDealSchedule,
  type ProjectDealScheduleResult,
} from "@/lib/projects/deal-schedule-actions";

const fr = { pdsMic };

type Errors = NonNullable<ProjectDealScheduleResult["fieldErrors"]>;

/** What the form starts from (ProjectDealScheduleView). */
export type DealScheduleDefaults = {
  shootOn: string | null;
  dealsOffset: number | null;
  contractsOffset: number | null;
  defaults: { deals: number; contracts: number };
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * « Tournage et échéances » of a PDS MIC (Ibé 02/12/2026): the shoot, then
 * the accords (S-3) and the contracts signed (S-1) computed from it and
 * changed here. A deadline is kept as days before the shoot, so that it
 * follows a shoot moved later; « Revenir au calcul » once one is changed.
 * The database decides again who may and checks the order.
 */
export function DealScheduleForm({
  projectId,
  initial,
  onDone,
}: {
  projectId: string;
  initial: DealScheduleDefaults;
  onDone: () => void;
}) {
  const t = fr.pdsMic.schedule;
  const { defaults } = initial;
  const [shootOn, setShootOn] = useState(initial.shootOn ?? "");
  // Days before the shoot; null: the default (S-3, S-1).
  const [dealsOffset, setDealsOffset] = useState(initial.dealsOffset);
  const [contractsOffset, setContractsOffset] = useState(
    initial.contractsOffset,
  );
  const [errors, setErrors] = useState<Errors>({});
  const { pending, error, run } = useWriteSubmit(onDone, "");
  const shoot = DAY.test(shootOn) ? shootOn : null;
  const dayOf = (offset: number | null, fallback: number) =>
    shoot ? shiftDay(shoot, -(offset ?? fallback)) : "";
  const dealsDueOn = dayOf(dealsOffset, defaults.deals);
  const contractsDueOn = dayOf(contractsOffset, defaults.contracts);
  // A date chosen: days before the shoot, null when it is the default.
  const offsetFrom = (day: string, fallback: number) => {
    if (!shoot || !DAY.test(day)) return null;
    const offset = daysBetween(day, shoot);
    return offset === fallback ? null : offset;
  };
  const changed = dealsOffset !== null || contractsOffset !== null;

  const submit = () => {
    if (!shoot) {
      setErrors({ shootOn: t.shootMissing });
      return void document.getElementById("deal-schedule-shoot")?.focus();
    }
    setErrors({});
    run(async () => {
      const result = await setProjectDealSchedule({
        projectId,
        shootOn: shoot,
        dealsDueOn,
        contractsDueOn,
      });
      if (!result.ok) setErrors(result.fieldErrors ?? {});
      return result;
    });
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Field
        id="deal-schedule-shoot"
        name="shootOn"
        type="date"
        label={t.shootOn}
        required
        value={shootOn}
        onChange={(event) => {
          setShootOn(event.target.value);
          setErrors((prev) => ({ ...prev, shootOn: undefined }));
        }}
        error={errors.shootOn}
      />
      <Field
        name="dealsDueOn"
        type="date"
        label={t.dealsField}
        value={dealsDueOn}
        disabled={!shoot}
        max={shoot ?? undefined}
        onChange={(event) => {
          setDealsOffset(offsetFrom(event.target.value, defaults.deals));
          setErrors((prev) => ({ ...prev, dealsDueOn: undefined }));
        }}
        error={errors.dealsDueOn}
      />
      <Field
        name="contractsDueOn"
        type="date"
        label={t.contractsField}
        value={contractsDueOn}
        disabled={!shoot}
        max={shoot ?? undefined}
        onChange={(event) => {
          setContractsOffset(
            offsetFrom(event.target.value, defaults.contracts),
          );
          setErrors((prev) => ({ ...prev, contractsDueOn: undefined }));
        }}
        error={errors.contractsDueOn}
      />
      {changed && shoot && (
        <div className="flex">
          <Button
            type="button"
            variant="underline"
            size="sm"
            className="px-0"
            onClick={() => {
              setDealsOffset(null);
              setContractsOffset(null);
              setErrors({});
            }}
          >
            {t.reset}
          </Button>
        </div>
      )}
      {/* The shoot missing is counted (« Manques à la validation »); an
          order refused by the server is said under its field alone. */}
      {errors.shootOn ? (
        <FormMessage kind="error">{fr.pdsMic.missingCount(1)}</FormMessage>
      ) : (
        error &&
        !errors.dealsDueOn &&
        !errors.contractsDueOn && (
          <FormMessage kind="error">{error}</FormMessage>
        )
      )}
      <DialogFormActions
        pending={pending}
        submitLabel={t.submit}
        onCancel={onDone}
      />
    </form>
  );
}
