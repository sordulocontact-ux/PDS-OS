"use client";

import { IconXmark } from "nucleo-sharp-essential";

import { SettingsRow } from "@/components/settings/settings-row";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { IconAction } from "@/components/ui/icon-action";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { SheetFieldView } from "@/lib/design/sheet-model";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { formatDay } from "@/lib/utils/day";

import { SheetControl } from "./sheet-control";
import {
  sheetFieldId,
  useSaveSheetField,
  useSheetErrors,
} from "./sheet-errors";
import { useConceptHelp } from "./use-concept-help";

const fr = { designSteps };

const t = fr.designSteps.sheets;

// A short value sits beside its label; a text or a group of chips, under it.
const BESIDE = ["date", "duration", "money"];

/**
 * One field of the Fiche as a row (`SettingsRow`): its label, its limit for
 * the delivery, its control in sight. Prefilled by PDS OS, an ⓘ says from
 * where (the Brief créatif, the Budget); missing after a refused sending, its
 * reason in red. The concept offers PO's help; an optional field added is
 * removed by its cross.
 */
export function SheetFormRow({
  projectId,
  sheetId,
  field: f,
  deliveryLimit,
  publishDay,
  onRemove,
}: {
  projectId: string;
  sheetId: string;
  field: SheetFieldView;
  // The last day the Production allows, and the day the action comes out.
  deliveryLimit: string | null;
  publishDay: string | null;
  // An optional field with no value known elsewhere.
  onRemove?: () => void;
}) {
  const { tried } = useSheetErrors();
  const save = useSaveSheetField(projectId, sheetId, f.key);
  const removal = useWriteSubmit(onRemove, t.saved);
  const help = useConceptHelp(projectId, sheetId, save);
  const id = sheetFieldId(sheetId, f.key);
  const error = tried && f.required && !f.text ? t.cards.errors[f.key] : null;
  const errorId = `${id}-error`;
  const group = ["ratios", "platforms", "subs"].includes(f.type) || f.choices;
  const control = (
    <SheetControl
      id={id}
      field={f}
      save={save}
      max={f.key === "delivery_date" ? deliveryLimit : null}
      invalid={Boolean(error)}
      describedBy={error ? errorId : undefined}
    />
  );
  return (
    <SettingsRow
      label={f.label}
      htmlFor={group ? undefined : id}
      required={f.required}
      stack={!BESIDE.includes(f.type)}
      description={
        f.key !== "delivery_date"
          ? undefined
          : deliveryLimit
            ? t.cards.deliveryBefore(formatDay(deliveryLimit))
            : publishDay
              ? t.cards.publishedOn(formatDay(publishDay))
              : undefined
      }
      hint={
        !f.stored && f.source ? <FactSourceHint label={f.source} /> : undefined
      }
      error={error}
      errorId={errorId}
      action={
        f.key === "concept"
          ? help.button
          : onRemove && (
              <IconAction
                label={t.cards.remove(f.label)}
                icon={IconXmark}
                variant="ghost"
                size="icon-sm"
                busy={removal.pending}
                onClick={() =>
                  f.stored ? removal.run(() => save(null)) : onRemove()
                }
              />
            )
      }
    >
      {f.key === "concept" ? (
        <div className="flex flex-col gap-3">
          {control}
          {help.panel}
        </div>
      ) : (
        control
      )}
    </SettingsRow>
  );
}
