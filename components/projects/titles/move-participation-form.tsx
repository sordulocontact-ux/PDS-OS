"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { OptionSelect } from "@/components/projects/option-select";
import type { MoveTarget } from "@/components/projects/titles/board-rows";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import { moveTitleParticipation } from "@/lib/projects/participation-move-actions";

const fr = { projectTitles };

/** « Déplacer sur un son » (03/12/2026): the son a guest on a title « à
 * nommer » moves onto, the only one preselected; the database moves the
 * participation itself and abandons the title left without a guest. */
export function MoveParticipationForm({
  projectId,
  participationId,
  artistName,
  targets,
  onDone,
}: {
  projectId: string;
  participationId: string;
  artistName: string;
  targets: MoveTarget[];
  onDone: () => void;
}) {
  const t = fr.projectTitles.participations.move;
  const [missing, setMissing] = useState(false);
  const { pending, error, run } = useWriteSubmit(onDone, "");
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const titleId = String(
          new FormData(event.currentTarget).get("titleId") ?? "",
        );
        const target = targets.find((other) => other.id === titleId);
        setMissing(!target);
        if (!target) return void document.getElementById("move-title")?.focus();
        run(() =>
          moveTitleParticipation({
            projectId,
            participationId,
            titleId: target.id,
            artistName,
            titleLabel: target.label,
          }),
        );
      }}
    >
      <OptionSelect
        id="move-title"
        name="titleId"
        label={t.target}
        required
        placeholder={t.targetPlaceholder}
        items={Object.fromEntries(targets.map((son) => [son.id, son.label]))}
        defaultValue={targets.length === 1 ? targets[0].id : null}
        onValueChange={() => setMissing(false)}
        error={missing ? t.targetRequired : undefined}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.submit}
        onCancel={onDone}
      />
    </form>
  );
}
