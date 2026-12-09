"use client";

import { useState } from "react";
import { toast } from "@/components/ui/toast";

import { useFramingAction } from "@/components/framing/use-framing-action";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormMore } from "@/components/ui/form-more";
import { FormRowInput, FormRows } from "@/components/ui/form-row";
import { strategyFollowUp } from "@/lib/i18n/fr/strategy-follow-up";
import { noteKpiMeasure } from "@/lib/strategy/actions/follow-up";

const fr = { strategyFollowUp };

/**
 * « Noter une valeur »: the value really read for a quantitative KPI, with
 * its date and where it was read, typed by the owner — never estimated by
 * PO. The follow-up compares the latest one to the target.
 */
export function NoteKpiButton({
  projectId,
  objectiveId,
  label,
  unit,
  today,
}: {
  projectId: string;
  objectiveId: string;
  label: string;
  unit: string | null;
  // "YYYY-MM-DD": a measure is never in the future.
  today: string;
}) {
  const t = fr.strategyFollowUp.kpis;
  const [open, setOpen] = useState(false);
  const { pending, run } = useFramingAction();
  const [value, setValue] = useState("");
  const [date, setDate] = useState(today);
  const [source, setSource] = useState("");
  const id = (field: string) => `kpi-${objectiveId}-${field}`;

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        {t.note}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.noteTitle(label)}
        closeLabel={t.close}
      >
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(
              () =>
                noteKpiMeasure({
                  projectId,
                  objectiveId,
                  value,
                  measuredOn: date,
                  source,
                }),
              () => {
                setOpen(false);
                setValue("");
                toast.success(t.saved);
              },
            );
          }}
        >
          <FormRows>
            <FormRowInput
              id={id("value")}
              label={`${t.value}${unit ? ` (${unit})` : ""}`}
              inputMode="decimal"
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="tabular-nums"
            />
            <FormRowInput
              id={id("date")}
              label={t.date}
              type="date"
              required
              max={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-fit"
            />
            <FormMore
              items={[
                {
                  key: "source",
                  label: t.source,
                  content: (
                    <FormRowInput
                      id={id("source")}
                      label={t.source}
                      maxLength={200}
                      value={source}
                      placeholder={t.sourcePlaceholder}
                      onChange={(e) => setSource(e.target.value)}
                    />
                  ),
                },
              ]}
            />
          </FormRows>
          <DialogFormActions
            pending={pending}
            submitLabel={t.save}
            pendingLabel={t.saving}
            onCancel={() => setOpen(false)}
          />
        </form>
      </FormDialog>
    </>
  );
}
