"use client";

import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { YesNoChoice, type YesNo } from "@/components/ui/yes-no-choice";
import { saveSheetField } from "@/lib/design/actions/sheet-step";
import type { SheetFieldView } from "@/lib/design/sheet-model";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { cn } from "@/lib/utils";

import { useSheetErrors } from "./sheet-errors";
import { SHEET_ICONS } from "./sheet-icons";

const fr = { designSteps };

const t = fr.designSteps.sheets;

/**
 * « Sous-titres * · Oui / Non » as a line of the Fiche (a short answer is a
 * line, PRINCIPES 4). « Oui » keeps how they were wanted (burned, a separate
 * file, both: that variant now belongs to the Montage's exports), « intégrés
 * aux exports » by default. Saved on the click; red with its reason only
 * once « Envoyer » was tried.
 */
export function SheetSubtitlesLine({
  projectId,
  sheetId,
  field: f,
  editable,
}: {
  projectId: string;
  sheetId: string;
  field: SheetFieldView;
  editable: boolean;
}) {
  const { pending, error, run } = useWriteSubmit(undefined, t.saved);
  const shown = useSheetErrors().shown.has(f.key) && f.value === null;
  const Icon = SHEET_ICONS.subtitles;
  const value: YesNo | null =
    f.value === null ? null : f.value === "none" ? "no" : "yes";
  const id = `sheet-missing-${sheetId}-${f.key}`;
  const label = editable && f.required ? `${f.label} *` : f.label;
  if (!editable && value === null) return null;
  return (
    <div
      id={id}
      tabIndex={-1}
      className={cn(
        "flex min-h-14 flex-wrap items-center justify-between gap-3 rounded-xl border border-[color:var(--border-hairline)] bg-card px-4 py-2.5",
        shown && "border-error",
      )}
    >
      <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
        <span className="flex items-center gap-2 text-body-md">
          <Icon aria-hidden className="size-4 shrink-0 text-[color:var(--text-secondary)]" />
          {label}
        </span>
        {(shown || error) && (
          <span className="text-body-sm font-semibold text-error">
            {error ?? t.cards.errors.subtitles}
          </span>
        )}
      </span>
      {editable ? (
        <YesNoChoice
          name={`${id}-choice`}
          legend={f.label}
          labels={{ yes: t.cards.yes, no: t.cards.no }}
          value={value}
          disabled={pending}
          invalid={shown}
          inline
          onChange={(next) =>
            run(() =>
              saveSheetField({
                projectId,
                sheetId,
                key: "subtitles",
                value:
                  next === "no"
                    ? "none"
                    : f.value && f.value !== "none"
                      ? f.value
                      : "burned",
              }),
            )
          }
        />
      ) : (
        <b className="font-semibold">
          {value === "no" ? t.cards.no : t.cards.yes}
        </b>
      )}
    </div>
  );
}
