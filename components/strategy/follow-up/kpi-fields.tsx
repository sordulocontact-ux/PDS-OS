"use client";

import { useRef, useState } from "react";

import { Field } from "@/components/auth/field";
import { FieldError, FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { Input } from "@/components/ui/input";
import { SavedInput } from "@/components/ui/saved-input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { formatBriefDate } from "@/lib/framing/assess";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { framing } from "@/lib/i18n/fr/framing";
import { strategyFollowUp } from "@/lib/i18n/fr/strategy-follow-up";
import { setKpiMeasure } from "@/lib/strategy/actions/follow-up";
import type { KpiRow } from "@/lib/strategy/follow-up-results";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { dialogs, framing, strategyFollowUp };

const number = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });

async function save(
  input: Parameters<typeof setKpiMeasure>[0],
): Promise<WriteResult> {
  const result = await setKpiMeasure(input);
  return result.ok
    ? { ok: true }
    : { ok: false, error: fr.framing.errors[result.error] };
}

/**
 * The value really read for a KPI and where it was read, each saved when it
 * is left: another value is today's measure, « Autre date » says the day when
 * it was read before. The source typed first waits for its value. Never
 * estimated by PO.
 */
export function KpiFields({
  projectId,
  kpi,
  today,
}: {
  projectId: string;
  kpi: KpiRow;
  // "YYYY-MM-DD": a measure is never in the future.
  today: string;
}) {
  const t = fr.strategyFollowUp.kpis;
  const { actual } = kpi;
  const ids = { projectId, objectiveId: kpi.id };
  const savedSource = actual?.source ?? "";
  // What was typed, kept while the record still holds what it started from.
  const [draft, setDraft] = useState<{ base: string; text: string } | null>(
    null,
  );
  const source = draft?.base === savedSource ? draft.text : savedSource;
  const { error, run } = useWriteSubmit(undefined, t.sourceSaved);
  const noting = useRef<Promise<WriteResult> | null>(null);
  const sourceError = `kpi-${kpi.id}-source-error`;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex flex-wrap items-start gap-2">
        <div className="flex w-36">
          <SavedInput
            id={`kpi-${kpi.id}-value`}
            label={t.valueOf(kpi.label)}
            value={actual ? number.format(actual.value) : ""}
            placeholder={t.value}
            inputMode="decimal"
            maxLength={20}
            className="text-right tabular-nums"
            doneMessage={t.saved}
            onSave={async (text) => {
              if (!text) return { ok: false, error: t.required };
              if (!/^\d[\d\s]*([.,]\d{1,2})?$/.test(text))
                return { ok: false, error: t.invalid };
              noting.current = save({ ...ids, value: text, source });
              return noting.current;
            }}
          />
        </div>
        <div className="flex min-w-48 flex-1 flex-col gap-1.5">
          <Input
            id={`kpi-${kpi.id}-source`}
            aria-label={t.sourceOf(kpi.label)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? sourceError : undefined}
            value={source}
            placeholder={t.source}
            maxLength={200}
            autoComplete="off"
            className="h-10"
            onChange={(e) =>
              setDraft({ base: savedSource, text: e.target.value })
            }
            onBlur={() => {
              if (source.trim() === savedSource) return;
              // Its value is saved, or on its way; else it waits for it.
              const value = noting.current;
              if (actual || value)
                run(async () => {
                  await value;
                  return save({ ...ids, source: source.trim() });
                });
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              e.currentTarget.blur();
            }}
          />
          <FieldError id={sourceError}>{error ?? undefined}</FieldError>
        </div>
      </div>
      {actual && (
        <span className="flex flex-wrap items-center gap-x-1.5 text-body-sm text-[color:var(--text-secondary)]">
          {[
            t.measuredOn(formatBriefDate(actual.on), null),
            kpi.percent !== null && t.progress(kpi.percent),
          ]
            .filter(Boolean)
            .join(" · ")}
          <span aria-hidden>·</span>
          <OtherDate
            label={kpi.label}
            on={actual.on}
            today={today}
            onSave={(measuredOn) => save({ ...ids, measuredOn })}
          />
        </span>
      )}
    </div>
  );
}

/** The day the value was really read, when it is not the day it was typed. */
function OtherDate({
  label,
  on,
  today,
  onSave,
}: {
  label: string;
  on: string;
  today: string;
  onSave: (day: string) => Promise<WriteResult>;
}) {
  const t = fr.strategyFollowUp.kpis;
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState(on);
  const { pending, error, setError, run } = useWriteSubmit(
    () => setOpen(false),
    t.dateSaved,
  );
  const close = () => setOpen(false);
  return (
    <>
      <Button
        variant="link"
        size="sm"
        className="h-auto p-0 font-normal text-[color:var(--text-secondary)] underline"
        onClick={() => {
          setDay(on);
          setError(null);
          setOpen(true);
        }}
      >
        {t.otherDate}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.dateOf(label)}
        closeLabel={fr.dialogs.close}
      >
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!day || day > today) return setError(t.dateFuture);
            if (day === on) return close();
            run(() => onSave(day));
          }}
        >
          <Field
            name="measuredOn"
            type="date"
            label={t.date}
            required
            max={today}
            value={day}
            onChange={(event) => setDay(event.target.value)}
          />
          <FormMessage kind="error">{error}</FormMessage>
          <DialogFormActions
            pending={pending}
            submitLabel={t.save}
            onCancel={close}
          />
        </form>
      </FormDialog>
    </>
  );
}
