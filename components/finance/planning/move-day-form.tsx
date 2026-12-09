"use client";

import { useId, useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRowInput } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { moveToDay } from "@/lib/finance/move-day-actions";
import { financePlanning } from "@/lib/i18n/fr/finance-planning";
import { todayInParis } from "@/lib/insights/dates";

const t = financePlanning.move;

/**
 * « Changer la date » of a move of the Planning, in its record: the
 * keyboard's way to what a drag does (the same `moveToDay`). `day`: the
 * day it is on now; `min`: none before it (an income's invoice day). Never
 * before today, like a drag: a forecast does not live in the past.
 */
export function MoveDayForm({
  target,
  day,
  min,
  onDone,
}: {
  target: { kind: "spend" | "income"; id: string };
  day: string;
  min?: string;
  onDone: () => void;
}) {
  const id = useId();
  const [value, setValue] = useState(day);
  const [tried, setTried] = useState(false);
  const submit = useWriteSubmit(onDone, t.done);
  const today = todayInParis();
  const floor = min && min > today ? min : today;
  const missing = !value
    ? t.errors.invalid
    : value < floor
      ? t.errors.past
      : null;

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (missing) return;
        submit.run(() => moveToDay({ ...target, day: value }));
      }}
    >
      <FormRowInput
        id={`${id}-day`}
        label={t.field}
        type="date"
        required
        autoFocus
        value={value}
        min={floor}
        onChange={(e) => setValue(e.target.value)}
        error={tried ? missing : null}
      />
      {submit.error && <FormMessage kind="error">{submit.error}</FormMessage>}
      <DialogFormActions
        pending={submit.pending}
        submitLabel={t.change}
        onCancel={onDone}
      />
    </form>
  );
}
