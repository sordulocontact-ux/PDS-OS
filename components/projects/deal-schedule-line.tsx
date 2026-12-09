"use client";

import { IconCalendarDays, IconPenWriting2 } from "nucleo-sharp-essential";
import { useState } from "react";

import {
  DealScheduleForm,
  type DealScheduleDefaults,
} from "@/components/projects/deal-schedule-form";
import { ModuleFacts } from "@/components/shell/module/module-facts";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";
import type { DealSchedule } from "@/lib/projects/deal-schedule";
import { formatDay, formatShortDay } from "@/lib/utils/day";

const fr = { dialogs, pdsMic };

/**
 * The shoot of a PDS MIC and its deadlines (Ibé 02/12/2026), on one sober
 * line as a module's facts: « Tournage Sam. 20/12/2026 · Accords avant le
 * 29/11 · Contrats signés avant le 13/12 », a deadline passed while it
 * still matters in the overdue tone (`late`), then a pencil to change them
 * for whoever may. No shoot yet: « Ajouter la date du tournage » for whoever
 * may, nothing for the others.
 */
export function DealScheduleLine({
  projectId,
  initial,
  schedule,
  canEdit,
  late,
}: {
  projectId: string;
  initial: DealScheduleDefaults;
  schedule: DealSchedule | null;
  canEdit: boolean;
  late: { deals: boolean; contracts: boolean };
}) {
  const t = fr.pdsMic.schedule;
  const [open, setOpen] = useState(false);
  if (!schedule && !canEdit) return null;
  const dialog = canEdit && (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      title={t.title}
      closeLabel={fr.dialogs.close}
    >
      <DealScheduleForm
        projectId={projectId}
        initial={initial}
        onDone={() => setOpen(false)}
      />
    </FormDialog>
  );
  if (!schedule)
    return (
      <>
        <Button
          type="button"
          variant="underline"
          size="sm"
          className="px-0"
          onClick={() => setOpen(true)}
        >
          <IconCalendarDays aria-hidden data-icon="inline-start" />
          {t.add}
        </Button>
        {dialog}
      </>
    );
  const short = (day: string) => formatShortDay(day, { bare: true });
  return (
    <div className="flex min-w-0 items-center gap-1">
      <ModuleFacts
        label={t.title}
        className="gap-x-3"
        facts={[
          { key: "shoot", label: t.shoot, value: formatDay(schedule.shootOn) },
          {
            key: "deals",
            label: t.dealsBefore,
            value: short(schedule.dealsDueOn),
            alert: late.deals ? t.late : undefined,
          },
          {
            key: "contracts",
            label: t.contractsBefore,
            value: short(schedule.contractsDueOn),
            alert: late.contracts ? t.late : undefined,
          },
        ]}
      />
      {canEdit && (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={t.edit}
                onClick={() => setOpen(true)}
              />
            }
          >
            <IconPenWriting2 aria-hidden />
          </TooltipTrigger>
          <TooltipContent side="bottom">{t.edit}</TooltipContent>
        </Tooltip>
      )}
      {dialog}
    </div>
  );
}
