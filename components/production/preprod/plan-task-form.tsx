"use client";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { OptionSelect } from "@/components/projects/option-select";
import type { Member } from "@/lib/framing/related";
import { productionPreprod } from "@/lib/i18n/fr/production-preprod";
import { createTaskFromAction } from "@/lib/production/preprod/actions-plan-task";
import type { PlanAction } from "@/lib/production/preprod/types";

const fr = { productionPreprod };

const t = fr.productionPreprod.plan;

/**
 * « Créer dans Travail », the explicit confirmation: a task needs a member
 * of PDS and a date, prefilled from the action when it has them; it is
 * created once.
 */
export function PlanTaskForm({
  projectId,
  action,
  members,
  onDone,
}: {
  projectId: string;
  action: PlanAction;
  members: Member[];
  onDone: () => void;
}) {
  const { pending, error, run } = useWriteSubmit(onDone, t.taskCreated);
  const pressenti =
    action.holder?.kind === "person" &&
    members.some((m) => m.personId === action.holder?.id)
      ? action.holder.id
      : null;
  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        run(() =>
          createTaskFromAction({
            projectId,
            actionId: action.id,
            assigneePersonId: String(data.get("assignee") ?? ""),
            dueDate: String(data.get("dueDate") ?? ""),
          }),
        );
      }}
    >
      <p className="text-[length:var(--type-display-sm)] leading-[var(--type-display-sm-lh)] font-medium">
        {action.title}
      </p>
      <FormRows>
        <OptionSelect
          id={`task-${action.id}-assignee`}
          name="assignee"
          label={t.taskAssignee}
          required
          items={Object.fromEntries(members.map((m) => [m.personId, m.name]))}
          defaultValue={pressenti}
        />
        <Field
          id={`task-${action.id}-due`}
          name="dueDate"
          type="date"
          label={t.taskDue}
          required
          defaultValue={action.dueDate ?? ""}
        />
      </FormRows>
      <FormMessage kind="error">{error}</FormMessage>
      <DialogFormActions
        pending={pending}
        submitLabel={t.taskConfirm}
        onCancel={onDone}
      />
    </form>
  );
}
