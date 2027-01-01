"use client";

import { useRef } from "react";

import { FieldError } from "@/components/auth/form-message";
import { SettingsRow } from "@/components/settings/settings-row";
import { DatePicker } from "@/components/ui/date-picker";
import { FactRowFrame } from "@/components/ui/fact-row-frame";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { Label } from "@/components/ui/label";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { saveSheetItem } from "@/lib/design/actions/sheet-step";
import { designSteps } from "@/lib/i18n/fr/design-steps";

const fr = { designSteps };

const t = fr.designSteps.sheets;

export type SheetItem = {
  id: string;
  title: string;
  objective: string | null;
  // The day it comes out: written, else proposed from the launch calendar.
  date: string | null;
  proposed: { date: string; source: string } | null;
};

/**
 * An element of a series to write (« Teaser 1 »), inside `Rows`: its
 * objective and the day it comes out, both in sight and saved as they are
 * filled, like the Fiche's own fields (Sacha, 31/12/2026). The day is
 * proposed from the launch calendar until written, an ⓘ says so.
 */
export function SheetItemForm({
  projectId,
  item,
}: {
  projectId: string;
  item: SheetItem;
}) {
  const { error, run } = useWriteSubmit(undefined, t.saved);
  // Both are written together: one left while the other is still being saved
  // must not bring the old one back.
  const latest = useRef({
    objective: item.objective ?? "",
    publishDate: item.date ?? "",
  });
  const save = (next: { objective?: string; publishDate?: string }) => {
    latest.current = { ...latest.current, ...next };
    return saveSheetItem({ projectId, itemId: item.id, ...latest.current });
  };
  const id = `sheet-item-${item.id}`;
  const day = item.date ?? item.proposed?.date ?? "";
  return (
    <SettingsRow label={item.title} stack>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Label htmlFor={`${id}-objective`}>{t.itemObjective}</Label>
          <SavedTextArea
            id={`${id}-objective`}
            label={`${item.title} : ${t.itemObjective}`}
            value={item.objective ?? ""}
            doneMessage={t.saved}
            onSave={(objective) => save({ objective })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="flex h-4 items-center gap-1">
            <Label htmlFor={`${id}-date`}>{t.itemDate}</Label>
            {!item.date && item.proposed && (
              <FactSourceHint label={item.proposed.source} />
            )}
          </span>
          <DatePicker
            id={`${id}-date`}
            key={day}
            defaultValue={day}
            className="h-10 tabular-nums"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(e) => {
              const publishDate = e.target.value;
              if (publishDate !== day) run(() => save({ publishDate }));
            }}
          />
          <FieldError id={`${id}-error`}>{error ?? undefined}</FieldError>
        </div>
      </div>
    </SettingsRow>
  );
}

/** The same element to read: « Teaser 1 · Validée », its objective, the day
 * it comes out. */
export function SheetItemRead({
  line,
  objective,
  dateText,
}: {
  line: string;
  objective: string | null;
  dateText: string | null;
}) {
  return (
    <FactRowFrame
      label={line}
      value={
        objective ?? (
          <span className="text-[color:var(--text-tertiary)]">
            {t.notFilled}
          </span>
        )
      }
      sourceNode={
        <span className="text-caption text-muted-foreground">
          {dateText ? t.publishedOn(dateText) : t.noPublish}
        </span>
      }
    />
  );
}
