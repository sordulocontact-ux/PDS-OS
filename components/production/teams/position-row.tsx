"use client";

import { IconXmark } from "nucleo-sharp-essential";
import { useOptimistic, useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { needLabel, roleLabel } from "@/components/production/teams/need-label";
import {
  PositionSeat,
  type SeatPeople,
} from "@/components/production/teams/position-seat";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { NumberStepper } from "@/components/ui/number-stepper";
import { SavedInput } from "@/components/ui/saved-input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { productionNeeds } from "@/lib/i18n/fr/production-needs";
import {
  deleteProductionNeed,
  patchProductionNeed,
} from "@/lib/production/needs-actions";
import { hasSpeciality, MAX_HEADCOUNT } from "@/lib/production/roles";
import type { ProductionNeed } from "@/lib/production/sheet";

const t = productionNeeds;

/**
 * A position on its line (Sacha, 01/01/2027, proto « Équipes d'un
 * tournage »): what it is and how many people it takes on the left, a place
 * per person on the right, everything in sight and saved at once. « − » at
 * one person removes the position, asked first when someone holds it.
 */
export function PositionRow({
  projectId,
  need,
  ...people
}: {
  projectId: string;
  need: ProductionNeed;
} & SeatPeople) {
  const [count, show] = useOptimistic(need.headcount);
  const [removing, setRemoving] = useState(false);
  const { pending, error, setError, run } = useWriteSubmit(
    () => setRemoving(false),
    t.edit.done,
  );
  const label = needLabel(need);
  const ref = { projectId, needId: need.id };
  const remove = () => run(() => deleteProductionNeed(ref), t.remove.done);
  const used = need.assignments.length > 0 || Boolean(need.note);
  const seats = Math.max(count, need.assignments.length);
  const field = (
    key: "label" | "speciality" | "note",
    words: { label: string; placeholder: string },
    required?: string,
  ) => (
    <SavedInput
      id={`position-${need.id}-${key}`}
      label={`${words.label} · ${label}`}
      value={need[key] ?? ""}
      maxLength={key === "note" ? 1000 : 120}
      placeholder={words.placeholder}
      doneMessage={t.edit.done}
      onSave={async (text) =>
        required && !text
          ? { ok: false, error: required }
          : patchProductionNeed({ ...ref, [key]: text })
      }
    />
  );
  return (
    <li className="grid gap-x-6 gap-y-3 px-5 py-4 @2xl:grid-cols-[12rem_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-2">
        {need.roleKey === "other" ? (
          field(
            "label",
            {
              label: t.fields.label,
              placeholder: t.fields.labelPlaceholder,
            },
            t.missing.label,
          )
        ) : (
          <span className="font-medium break-words">
            {roleLabel(need.roleKey)}
          </span>
        )}
        {hasSpeciality(need.family) &&
          field("speciality", {
            label: t.fields.speciality,
            placeholder: t.fields.specialityPlaceholder,
          })}
        <NumberStepper
          compact
          clearable
          value={count}
          min={1}
          max={MAX_HEADCOUNT}
          format={String}
          emptyLabel=""
          label={t.count.label(label)}
          lessLabel={count > 1 ? t.count.less : t.remove.named(label)}
          moreLabel={t.count.more}
          clearIcon={<IconXmark aria-hidden />}
          onChange={(next) => {
            if (next === null) return used ? setRemoving(true) : remove();
            run(async () => {
              show(next);
              return patchProductionNeed({ ...ref, headcount: next });
            });
          }}
        />
        <FieldError id={`position-${need.id}-error`}>
          {removing ? undefined : (error ?? undefined)}
        </FieldError>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        {Array.from({ length: seats }, (_, i) => (
          <PositionSeat
            key={i}
            projectId={projectId}
            need={need}
            index={i}
            assignment={need.assignments[i] ?? null}
            {...people}
          />
        ))}
        {/* Written before the briefs joined the teams: still to correct. */}
        {need.note &&
          field("note", {
            label: t.fields.note,
            placeholder: t.fields.notePlaceholder,
          })}
      </div>
      <ConfirmDialog
        open={removing}
        onOpenChange={(open) => {
          setError(null);
          setRemoving(open);
        }}
        title={t.remove.title}
        description={t.remove.body(label)}
        cancelLabel={t.cancel}
        closeLabel={t.close}
        confirmLabel={t.remove.confirm}
        pendingLabel={t.remove.pending}
        pending={pending}
        destructive
        error={error}
        onConfirm={remove}
      />
    </li>
  );
}
