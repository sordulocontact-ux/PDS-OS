"use client";

import { useState } from "react";

import { OptionSelect } from "@/components/projects/option-select";
import { Button } from "@/components/ui/button";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { useDesignAction } from "@/components/design/work/use-design-action";
import { formatDay } from "@/lib/assistant/facts";
import { assignDesignResponsible } from "@/lib/design/actions/people";
import type { DesignHolder } from "@/lib/design/people";
import type { Member } from "@/lib/framing/related";
import { conceptionIntents } from "@/lib/i18n/fr/conception-intents";
import { roles } from "@/lib/i18n/fr/roles";

const fr = { conceptionIntents, roles };

/**
 * The responsible of the artistic direction or of a Fiche Livrable: who
 * holds it and since when; the owner designates (« Désigner »). PO's
 * suggestions come first in the list, marked as such, never pre-selected:
 * a suggestion is not an assignment (ticket § 5).
 */
export function ResponsiblePicker({
  projectId,
  scope,
  sheetId,
  current,
  members,
  suggestions,
  canAssign,
  title,
  compact = false,
}: {
  projectId: string;
  scope: "direction" | "sheet";
  sheetId: string | null;
  current: DesignHolder | null;
  members: Member[];
  suggestions: Member[];
  canAssign: boolean;
  // Defaults to « Responsable de la direction artistique » / « de la fiche ».
  title?: string;
  // The « Changer » of « Qui fait quoi » (RolesPanel): the button alone.
  compact?: boolean;
}) {
  const t = fr.conceptionIntents.people;
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className={compact ? "hidden" : "flex min-w-0 flex-col gap-0.5"}>
        <p className="text-body-md font-medium">
          {title ??
            (scope === "direction"
              ? t.responsibleTitle
              : t.sheetResponsibleTitle)}
        </p>
        <p className="text-caption text-muted-foreground">
          {current?.since
            ? t.since(current.name, formatDay(current.since.slice(0, 10)))
            : (current?.name ?? t.none)}
        </p>
      </div>
      {canAssign && (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          {compact && current
            ? fr.roles.change
            : current
              ? t.change
              : t.designate}
        </Button>
      )}
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title={t.dialogTitle}
        closeLabel={t.close}
      >
        <ResponsibleForm
          onDone={() => setOpen(false)}
          assign={(personId) =>
            assignDesignResponsible(projectId, scope, sheetId, personId)
          }
          members={members}
          suggestions={suggestions}
          current={current?.personId ?? null}
        />
      </FormDialog>
    </div>
  );
}

function ResponsibleForm({
  assign,
  members,
  suggestions,
  current,
  onDone,
}: {
  assign: (personId: string) => ReturnType<typeof assignDesignResponsible>;
  members: Member[];
  suggestions: Member[];
  current: string | null;
  onDone: () => void;
}) {
  const t = fr.conceptionIntents.people;
  const { pending, run } = useDesignAction();
  const suggested = new Set(suggestions.map((s) => s.personId));
  // Suggestions first (marked), then every other member, by name.
  const items = Object.fromEntries([
    ...suggestions
      .filter((s) => members.some((m) => m.personId === s.personId))
      .map((s) => [s.personId, t.suggestion(s.name)]),
    ...members
      .filter((m) => !suggested.has(m.personId) && m.name)
      .map((m) => [m.personId, m.name]),
  ]);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const personId = String(new FormData(e.currentTarget).get("personId"));
        if (!personId) return;
        run(() => assign(personId), { success: t.assigned, onSuccess: onDone });
      }}
    >
      <OptionSelect
        name="personId"
        label={t.personLabel}
        placeholder={t.personPlaceholder}
        required
        items={items}
        defaultValue={current}
      />
      <DialogFormActions
        pending={pending}
        submitLabel={t.submit}
        pendingLabel={t.submitting}
        onCancel={onDone}
      />
    </form>
  );
}
