"use client";

import { SettingsRow } from "@/components/settings/settings-row";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { BRIEF_DATES, type BriefDate } from "@/lib/master-workflow/brief-types";
import { proposeMasterCalendar } from "@/lib/master-workflow/calendar";
import { cn } from "@/lib/utils";
import { formatDay } from "@/lib/utils/day";

import { briefDateField } from "./brief-fields";
import { useBriefDate } from "./use-brief-date";

const fr = { masterBrief };

const t = fr.masterBrief;

export type BriefDates = Record<
  BriefDate,
  { value: string | null; proposed: boolean }
>;

/**
 * « Dates » of the Brief: one row per date (Sacha, 21/12/2026: « les dates
 * doivent bien se voir, une par ligne »), its help saying where it counts
 * from (« 6 jours avant le master final »), and on the right the day itself
 * in a date field already in sight (« Ven. 05/02/2027 », digits tabular, the
 * master final in semibold since the others count from it) whose calendar
 * opens on a click. A day changed by hand says « Modifiée · proposée le … »
 * and offers « Revenir à la date proposée »; the order of the four is
 * refused by the server with its reason.
 */
export function BriefSheetDates({
  projectId,
  dates,
  canEdit,
}: {
  projectId: string;
  dates: BriefDates;
  canEdit: boolean;
}) {
  const proposal = proposeMasterCalendar(dates.masterFinalDue.value);
  return (
    <>
      {BRIEF_DATES.map((key) => (
        <DateRow
          key={key}
          projectId={projectId}
          dateKey={key}
          value={dates[key].value}
          // Written by hand and not the day the code proposes.
          proposed={key === "masterFinalDue" ? null : (proposal?.[key] ?? null)}
          byHand={!dates[key].proposed}
          canEdit={canEdit}
        />
      ))}
    </>
  );
}

function DateRow({
  projectId,
  dateKey,
  value,
  proposed,
  byHand,
  canEdit,
}: {
  projectId: string;
  dateKey: BriefDate;
  value: string | null;
  proposed: string | null;
  byHand: boolean;
  canEdit: boolean;
}) {
  const date = useBriefDate(projectId, dateKey, value);
  const final = dateKey === "masterFinalDue";
  const modified = byHand && proposed !== null && value !== proposed;
  const id = briefDateField(dateKey);
  return (
    <SettingsRow
      label={t.dates.names[dateKey]}
      htmlFor={id}
      description={
        modified ? t.dates.modified(formatDay(proposed)) : t.dates.help[dateKey]
      }
      error={date.error}
      errorId={`${id}-error`}
    >
      <div className="flex flex-wrap items-center justify-end gap-2">
        {canEdit && modified && (
          <Button
            variant="outline"
            size="sm"
            disabled={date.pending}
            onClick={date.backToProposed}
          >
            {t.dates.backToProposed}
          </Button>
        )}
        <DatePicker
          id={id}
          value={date.day}
          required
          readOnly={!canEdit}
          aria-describedby={date.error ? `${id}-error` : undefined}
          aria-invalid={date.error ? true : undefined}
          onChange={(e) => date.change(e.target.value)}
          className={cn("h-10 w-44 tabular-nums", final && "font-semibold")}
        />
      </div>
    </SettingsRow>
  );
}
