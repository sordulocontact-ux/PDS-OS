"use client";

import { SavedChips } from "@/components/ui/saved-chips";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { PLATFORMS } from "@/lib/design/sheet-fields";
import {
  RATIO_PRESETS,
  SUBTITLE_CHOICES,
  type FieldValue,
  type Money,
  type SheetFieldView,
} from "@/lib/design/sheet-model";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { joinDotList, parseDotList } from "@/lib/utils/dot-list";
import type { WriteResult } from "@/lib/utils/write-result";

import { SheetBudget } from "./sheet-budget";
import { SheetDate, SheetDuration } from "./sheet-short-fields";

const fr = { designSteps };

const t = fr.designSteps.sheets;

export type SheetControlProps = {
  id: string;
  field: SheetFieldView;
  save: (value: FieldValue) => Promise<WriteResult>;
  invalid: boolean;
  describedBy?: string;
};

/**
 * The control of a Fiche's field by its type, saved as it is filled: chips
 * for what combines (formats, platforms, the format of a content with
 * « Autre »), segments for one choice (subtitles), a text zone, a date, a
 * duration, an amount.
 */
export function SheetControl({
  max,
  ...props
}: SheetControlProps & { max: string | null }) {
  const { id, field: f, save, invalid, describedBy } = props;
  if (f.type === "date") return <SheetDate {...props} max={max} />;
  if (f.type === "duration") return <SheetDuration {...props} />;
  if (f.type === "money")
    return <SheetBudget id={id} value={f.value as Money | null} save={save} />;
  if (f.type === "subs") return <Subtitles {...props} />;
  if (f.type === "ratios" || f.type === "platforms" || f.choices) {
    const chosen = Array.isArray(f.value) ? f.value : parseDotList(f.text);
    const usual: readonly string[] =
      f.type === "ratios"
        ? RATIO_PRESETS
        : f.type === "platforms"
          ? PLATFORMS
          : (f.choices ?? []);
    const names: Record<string, string> =
      f.type === "platforms" ? t.platformNames : {};
    return (
      <SavedChips
        id={id}
        label={f.label}
        chips={[...usual, ...chosen.filter((c) => !usual.includes(c))].map(
          (key) => ({ key, label: names[key] ?? key }),
        )}
        chosen={chosen}
        onChange={(keys) => save(f.choices ? joinDotList(keys) : keys)}
        doneMessage={t.saved}
        other={f.choices ? t.cards.otherFormat : undefined}
        describedBy={describedBy}
      />
    );
  }
  return (
    <SavedTextArea
      id={id}
      label={f.label}
      value={typeof f.value === "string" ? f.value : ""}
      placeholder={f.example}
      maxLength={4000}
      invalid={invalid}
      describedBy={describedBy}
      doneMessage={t.saved}
      onSave={(text) => save(text || null)}
    />
  );
}

function Subtitles({
  id,
  field: f,
  save,
  invalid,
  describedBy,
}: SheetControlProps) {
  const { pending, error, run } = useWriteSubmit(undefined, t.saved);
  return (
    <div id={id} className="flex flex-col items-start gap-2">
      <SegmentedControl<string>
        aria-label={f.label}
        aria-describedby={describedBy}
        value={typeof f.value === "string" ? f.value : null}
        onChange={(next) => next && run(() => save(next))}
        options={SUBTITLE_CHOICES.map((value, i) => ({
          value,
          label: t.subtitles[i],
        }))}
        className={
          pending
            ? "pointer-events-none opacity-60"
            : invalid
              ? "border-error"
              : undefined
        }
      />
      {error && <p className="text-xs font-medium text-error">{error}</p>}
    </div>
  );
}
