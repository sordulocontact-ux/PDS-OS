"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { OptionSelect } from "@/components/framing/option-select";
import { useFramingAction } from "@/components/framing/use-framing-action";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { FormRow, FormRows } from "@/components/ui/form-row";
import {
  addConstraint,
  updateConstraint,
} from "@/lib/framing/actions/constraints";
import {
  isConstraintType,
  type ConstraintType,
} from "@/lib/framing/constraints";
import type { FramingData } from "@/lib/framing/queries";
import { framingGuide } from "@/lib/i18n/fr/framing-guide";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";

const fr = { framingGuide, framingIntel };

type Constraint = FramingData["constraints"][number];

/**
 * Adds a "Cadre & contraintes" line, or corrects one (type, text, removal).
 * Mounted per opening by FormDialog: it always starts from the saved line.
 */
export function ConstraintDialog({
  projectId,
  constraint,
  open,
  onOpenChange,
  scope = "budget",
}: {
  projectId: string;
  // null: a new line.
  constraint: Constraint | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // « Budget & contraintes » types its lines; « Cadre juridique » only
  // holds rights lines (its known blockers).
  scope?: "budget" | "legal";
}) {
  const t = fr.framingGuide.frame;
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={constraint ? t.editTitle : t.add}
      closeLabel={fr.framingGuide.close}
    >
      <ConstraintForm
        projectId={projectId}
        constraint={constraint}
        scope={scope}
        onDone={() => onOpenChange(false)}
      />
    </FormDialog>
  );
}

function ConstraintForm({
  projectId,
  constraint,
  scope,
  onDone,
}: {
  projectId: string;
  constraint: Constraint | null;
  scope: "budget" | "legal";
  onDone: () => void;
}) {
  const t = fr.framingGuide.frame;
  const { pending, run, error } = useFramingAction({ inline: true });
  const [type, setType] = useState<ConstraintType>(
    constraint && isConstraintType(constraint.type)
      ? constraint.type
      : scope === "legal"
        ? "rights"
        : "budget",
  );
  const budgetTypes = Object.fromEntries(
    Object.entries(fr.framingIntel.constraintTypes).filter(
      ([key]) => key !== "rights",
    ),
  );
  const [text, setText] = useState(constraint?.text ?? "");

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        run(
          () =>
            constraint
              ? updateConstraint(projectId, constraint.id, {
                  type,
                  text,
                  review_status: "confirmed",
                })
              : addConstraint(projectId, type, text),
          onDone,
        );
      }}
    >
      <FormRows>
        {scope === "budget" && (
          <FormRow label={t.type} htmlFor="constraint-type" required>
            <OptionSelect
              id="constraint-type"
              required
              label={t.type}
              options={budgetTypes}
              value={type}
              onChange={(v) => isConstraintType(v) && setType(v)}
              fill
            />
          </FormRow>
        )}
        <TextareaField
          id="constraint-text"
          name="text"
          label={t.text}
          aria-required
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          autoFocus
        />
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <div className="flex flex-wrap justify-end gap-2">
        {constraint && (
          <Button
            type="button"
            size="lg"
            variant="outline"
            className="mr-auto"
            disabled={pending}
            onClick={() =>
              run(
                () =>
                  updateConstraint(projectId, constraint.id, {
                    review_status: "rejected",
                  }),
                onDone,
              )
            }
          >
            {t.remove}
          </Button>
        )}
        <Button
          type="submit"
          size="lg"
          disabled={pending || text.trim() === ""}
        >
          {fr.framingGuide.save}
        </Button>
      </div>
    </form>
  );
}
