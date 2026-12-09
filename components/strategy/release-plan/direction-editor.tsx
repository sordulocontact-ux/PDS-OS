"use client";

import { useState } from "react";

import { OptionSelect } from "@/components/framing/option-select";
import { ChipChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormRow, FormRowInput, FormRows } from "@/components/ui/form-row";
import { strategyReleasePlan } from "@/lib/i18n/fr/strategy-release-plan";
import {
  THEMES,
  type Direction,
  type FontPairing,
} from "@/lib/strategy/documents/direction";

const fr = { strategyReleasePlan };

const COLORS = ["background", "ink", "accent"] as const;

/**
 * « Modifier » a proposed direction: its theme, its three colours and its
 * typographic pairing. Saving makes it the owner's validated direction.
 */
export function DirectionEditor({
  initial,
  pending,
  onSave,
  onCancel,
}: {
  initial: Direction;
  pending: boolean;
  onSave: (direction: Direction) => void;
  onCancel: () => void;
}) {
  const t = fr.strategyReleasePlan.direction;
  const a = fr.strategyReleasePlan.actions;
  const [draft, setDraft] = useState(initial);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ ...draft, accepted: true });
      }}
    >
      <FormRows>
        <ChipChoice
          name="direction-theme"
          legend={t.title}
          value={draft.theme}
          onChange={(theme) => theme && setDraft((d) => ({ ...d, theme }))}
          options={THEMES.map((value) => ({ value, label: t.themes[value] }))}
        />
        {COLORS.map((key) => (
          <FormRowInput
            key={key}
            id={`direction-${key}`}
            label={t[key]}
            type="color"
            value={draft[key]}
            aria-label={t.colorLabel(t[key])}
            onChange={(e) =>
              setDraft((d) => ({ ...d, [key]: e.target.value.toLowerCase() }))
            }
            className="h-10 w-20 p-1"
          />
        ))}
        <FormRow label={t.fonts} htmlFor="direction-fonts">
          <OptionSelect
            id="direction-fonts"
            label={t.fonts}
            options={t.pairings}
            value={draft.fonts}
            onChange={(fonts) =>
              setDraft((d) => ({ ...d, fonts: fonts as FontPairing }))
            }
          />
        </FormRow>
      </FormRows>
      <DialogFormActions
        pending={pending}
        submitLabel={a.save}
        pendingLabel={a.saving}
        onCancel={onCancel}
      />
    </form>
  );
}
