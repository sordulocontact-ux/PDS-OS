"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useOptimistic, useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { availabilitySaid } from "@/components/production/teams/availability-said";
import { HolderPickList } from "@/components/production/teams/holder-pick-list";
import { needLabel } from "@/components/production/teams/need-label";
import { Button } from "@/components/ui/button";
import { PersonSelect } from "@/components/ui/person-select";
import { SavedInput } from "@/components/ui/saved-input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { Member } from "@/lib/framing/related";
import { productionNeeds } from "@/lib/i18n/fr/production-needs";
import { setAssignmentAvailability } from "@/lib/production/needs-actions";
import type {
  Availability,
  NetworkOption,
  ProductionAssignment,
  ProductionNeed,
} from "@/lib/production/sheet";

const t = productionNeeds;
const AVAILABILITIES = ["to_confirm", "available", "unavailable"] as const;

export type SeatPeople = {
  members: Member[];
  contacts: NetworkOption[];
  canAddContact: boolean;
};

/** One place of a position: who holds it, always visible, then what they
 * answered and a note once someone does. */
export function PositionSeat({
  projectId,
  need,
  index,
  assignment,
  members,
  contacts,
  canAddContact,
}: {
  projectId: string;
  need: ProductionNeed;
  index: number;
  assignment: ProductionAssignment | null;
} & SeatPeople) {
  const id = `seat-${need.id}-${index}`;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <PersonSelect
        id={id}
        value={assignment ? { name: assignment.holder.name, sub: "" } : null}
        label={t.assign.label(needLabel(need))}
        placeholder={t.holders.placeholder}
      >
        {(hold) => (
          <HolderPickList
            projectId={projectId}
            need={need}
            assignment={assignment}
            members={members}
            contacts={contacts}
            canAddContact={canAddContact}
            onCreating={hold}
          />
        )}
      </PersonSelect>
      {assignment && (
        // Another person: nothing of the former one's stays on screen.
        <SeatAnswer
          key={assignment.id}
          id={id}
          projectId={projectId}
          assignment={assignment}
        />
      )}
    </div>
  );
}

function SeatAnswer({
  id,
  projectId,
  assignment,
}: {
  id: string;
  projectId: string;
  assignment: ProductionAssignment;
}) {
  const [availability, show] = useOptimistic(assignment.availability);
  const [noting, setNoting] = useState(false);
  const { error, run } = useWriteSubmit(undefined, t.assignment.changed);
  const name = assignment.holder.name;
  return (
    <>
      <span title={availabilitySaid(assignment)}>
        <SegmentedControl<Availability>
          aria-label={t.availability.of(name)}
          value={availability}
          onChange={(next) =>
            next &&
            run(async () => {
              show(next);
              return setAssignmentAvailability({
                projectId,
                assignmentId: assignment.id,
                availability: next,
              });
            })
          }
          options={AVAILABILITIES.map((value) => ({
            value,
            label: t.availability.values[value],
          }))}
        />
      </span>
      {assignment.note || noting ? (
        <div className="flex w-full">
          <SavedInput
            id={`${id}-note`}
            label={t.assignment.noteOf(name)}
            value={assignment.note ?? ""}
            maxLength={500}
            placeholder={t.assignment.notePlaceholder}
            autoFocus={noting}
            doneMessage={t.assignment.noted}
            onSave={(note) =>
              setAssignmentAvailability({
                projectId,
                assignmentId: assignment.id,
                note,
              })
            }
          />
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="border-dashed"
          aria-label={t.assignment.noteOf(name)}
          onClick={() => setNoting(true)}
        >
          <IconPlus aria-hidden />
          {t.assignment.note}
        </Button>
      )}
      <FieldError id={`${id}-error`}>{error ?? undefined}</FieldError>
    </>
  );
}
