"use client";

import { IconChevronLeft, IconChevronRight } from "nucleo-sharp-essential";

import { FieldError } from "@/components/auth/form-message";
import { PageAside } from "@/components/shell/page-aside";
import { Button } from "@/components/ui/button";
import { ChoiceCards } from "@/components/ui/choice-cards";
import { FilterChip } from "@/components/ui/filter-chip";
import { fieldLabelClass } from "@/components/ui/form-layout";
import { IconAction } from "@/components/ui/icon-action";
import { Input } from "@/components/ui/input";
import { RequiredMark } from "@/components/ui/required-mark";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import { dayOf } from "@/lib/ui/planche/days";
import { OFFSET_BOUNDS, stepDay } from "@/lib/ui/planche/scale";
import { PLANCHE_TYPES, type PlancheType } from "@/lib/marketing/planche/types";
import { formatDay } from "@/lib/utils/day";
import { ViewLink } from "@/components/ui/view-link";
import { buttonVariants } from "@/components/ui/button";

import type { BoardLane } from "@/components/ui/planche/model";
import { TypeIcon } from "./type-icons";

const t = marketingPlanche;
const SHORTCUTS = [-28, -21, -14, -7, -3, 0, 7];

export type PanelValues = {
  type: PlancheType;
  name: string;
  lane: string;
  offset: number | null;
  budget: string;
};

export type PanelState =
  | { step: "type" }
  | {
      step: "form";
      key: string;
      isNew: boolean;
      values: PanelValues;
      nameError: boolean;
      // Started: its type is said, never changed.
      typeLocked: boolean;
      // PO's proposal: « Garder » / « Retirer », its words under the form.
      proposal: string | null;
      removable: boolean;
    };

const typeChoices = PLANCHE_TYPES.map((type) => ({
  value: type,
  label: t.types[type].label,
  icon: (
    <TypeIcon
      type={type}
      className="size-5 text-[color:var(--text-secondary)]"
    />
  ),
}));

/**
 * The panel of an action of the Planche (proto « Planche 2 » and « 3 »), a
 * frame anchored at the right of the page (Sacha 04/12/2026): « + Action »
 * first asks the type in large tiles, then the form — type, name (filled by
 * the type), « Pour » (a collective), date in J-n with its day said (‹ ›,
 * shortcuts, « À dater »), estimated budget. What changes here moves its
 * card at once; « Enregistrer » writes it, closing without forgets it.
 */
export function ActionPanel({
  state,
  lanes,
  pending,
  error,
  returnFocusId,
  onChange,
  onType,
  onSave,
  onRemove,
  onClose,
  dateOnly,
}: {
  // The Marketing page after the Stratégie's validation: its date and its
  // release only, « Ouvrir l'action » beside « Enregistrer ».
  dateOnly?: { href: string };
  state: PanelState | null;
  lanes: BoardLane[];
  pending: boolean;
  error: string | null;
  returnFocusId: string | null;
  onChange: (values: Partial<PanelValues>) => void;
  onType: (type: PlancheType) => void;
  onSave: () => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const form = state?.step === "form" ? state : null;
  const v = form?.values;
  const title =
    !form || form.isNew ? t.sheet.newTitle : v?.name.trim() || t.sheet.newTitle;
  const lane = lanes.find((l) => l.key === v?.lane) ?? lanes[0];
  const day =
    v && v.offset !== null ? dayOf(lane?.date ?? null, v.offset) : null;
  const footer = form ? (
    <>
      <Button
        aria-busy={pending || undefined}
        onClick={() => !pending && onSave()}
      >
        {form.proposal !== null ? t.sheet.keep : t.sheet.save}
      </Button>
      {dateOnly ? (
        <ViewLink
          href={dateOnly.href}
          className={buttonVariants({ variant: "outline" })}
        >
          {t.sheet.openAction}
        </ViewLink>
      ) : form.isNew ? (
        <Button variant="outline" onClick={onClose}>
          {t.sheet.cancel}
        </Button>
      ) : (
        form.removable && (
          <Button variant="outline" disabled={pending} onClick={onRemove}>
            {form.proposal !== null ? t.sheet.discard : t.sheet.remove}
          </Button>
        )
      )}
    </>
  ) : (
    <Button variant="outline" onClick={onClose}>
      {t.sheet.cancel}
    </Button>
  );
  return (
    <PageAside
      open={state !== null}
      title={title}
      onClose={onClose}
      returnFocusId={returnFocusId}
      footer={footer}
    >
      {!form || !v ? (
        <ChoiceCards
          name="planche-new-type"
          legend={t.sheet.type}
          hideLegend
          variant="tile"
          size="sm"
          columns={2}
          choices={typeChoices}
          value={null}
          onChange={onType}
        />
      ) : (
        <>
          {form.typeLocked || dateOnly ? (
            <div className="flex flex-col gap-1.5">
              <span className={fieldLabelClass}>{t.sheet.type}</span>
              <span className="flex items-center gap-2">
                <TypeIcon
                  type={v.type}
                  className="size-4 text-[color:var(--text-secondary)]"
                />
                {t.types[v.type].label}
              </span>
            </div>
          ) : (
            <ChoiceCards
              name="planche-type"
              legend={t.sheet.type}
              variant="tile"
              size="sm"
              columns={4}
              choices={typeChoices}
              value={v.type}
              onChange={(type) => onChange({ type })}
            />
          )}
          {!dateOnly && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="planche-name" className={fieldLabelClass}>
              {t.sheet.name}
              <RequiredMark announce />
            </label>
            <Input
              id="planche-name"
              data-autofocus
              value={v.name}
              aria-invalid={form.nameError || undefined}
              aria-describedby={
                form.nameError ? "planche-name-error" : undefined
              }
              onChange={(e) => onChange({ name: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onSave();
                }
              }}
            />
            <FieldError id="planche-name-error">
              {form.nameError ? t.sheet.nameError : undefined}
            </FieldError>
          </div>
          )}
          {lanes.length > 1 && (
            <div className="flex flex-col gap-1.5">
              <span className={fieldLabelClass}>{t.sheet.pour}</span>
              <SegmentedControl
                aria-label={t.sheet.pour}
                options={lanes.map((l) => ({ value: l.key, label: l.name }))}
                value={v.lane}
                onChange={(next) => next && onChange({ lane: next })}
              />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <span className={fieldLabelClass}>{t.sheet.date}</span>
            {v.offset !== null ? (
              <div className="flex flex-wrap items-center gap-2">
                <IconAction
                  label={t.sheet.earlier}
                  icon={IconChevronLeft}
                  size="icon-sm"
                  onClick={() =>
                    onChange({
                      offset: stepDay(
                        v.offset as number,
                        -1,
                        false,
                        OFFSET_BOUNDS,
                      ),
                    })
                  }
                />
                <span className="min-w-14 text-center font-[550] tabular-nums">
                  {t.jn(v.offset)}
                </span>
                <IconAction
                  label={t.sheet.later}
                  icon={IconChevronRight}
                  size="icon-sm"
                  onClick={() =>
                    onChange({
                      offset: stepDay(
                        v.offset as number,
                        1,
                        false,
                        OFFSET_BOUNDS,
                      ),
                    })
                  }
                />
                {day && (
                  <span className="text-[color:var(--text-secondary)]">
                    {formatDay(day)}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-[color:var(--text-secondary)]">
                {t.toDate}
              </span>
            )}
            <div className="flex flex-wrap gap-1.5">
              {SHORTCUTS.map((j) => (
                <FilterChip
                  key={j}
                  pressed={v.offset === j}
                  onClick={() => onChange({ offset: j })}
                >
                  {t.jn(j)}
                </FilterChip>
              ))}
              <FilterChip
                pressed={v.offset === null}
                onClick={() => onChange({ offset: null })}
              >
                {t.toDate}
              </FilterChip>
            </div>
          </div>
          {!dateOnly && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="planche-budget" className={fieldLabelClass}>
              {t.sheet.budget}
            </label>
            <Input
              id="planche-budget"
              type="number"
              inputMode="numeric"
              min={0}
              step={100}
              className="max-w-40 tabular-nums"
              value={v.budget}
              onChange={(e) => onChange({ budget: e.target.value })}
            />
          </div>
          )}
          {form.proposal && (
            <p className="text-[length:var(--type-caption)] text-[color:var(--text-tertiary)]">
              {t.sheet.source(form.proposal)}
            </p>
          )}
          {error && <p className="text-xs font-medium text-error">{error}</p>}
        </>
      )}
    </PageAside>
  );
}
