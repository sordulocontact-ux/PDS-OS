"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { legalForms } from "@/lib/i18n/fr/legal-forms";
import { MAIN_PICKS, MORE_PICKS, type RolePick } from "@/lib/legal/forms/picks";

const fr = { legalForms };

/** The fiche's one role question (PDS MIC 3, 07): « Votre rôle sur le titre »,
 * several choices, the less usual roles behind « Autre rôle ». */
export function RoleStep({
  picks,
  otherRole,
  network = false,
  onToggle,
  onOtherRole,
  onNext,
}: {
  picks: RolePick[];
  otherRole: string;
  // A Réseau fiche: no title to name.
  network?: boolean;
  onToggle: (pick: RolePick) => void;
  onOtherRole: (value: string) => void;
  onNext: () => void;
}) {
  const t = fr.legalForms;
  const title = network ? t.public.rolesTitleNetwork : t.public.rolesTitle;
  const [more, setMore] = useState(() =>
    MORE_PICKS.some((pick) => picks.includes(pick)),
  );
  const choice = (pick: RolePick) => (
    <label
      key={pick}
      className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 has-checked:border-selection has-checked:bg-selection-bg modern:py-3"
    >
      <Checkbox
        className="shrink-0"
        checked={picks.includes(pick)}
        onChange={() => onToggle(pick)}
      />
      <span className="font-medium">
        {t.picks[pick] ?? (t.roles as Record<string, string>)[pick]}
      </span>
    </label>
  );
  return (
    <fieldset className="flex flex-col gap-4 rounded-2xl border bg-background p-4 sm:p-6">
      <legend className="sr-only">{title}</legend>
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{t.public.rolesHint}</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">{MAIN_PICKS.map(choice)}</div>
      {more ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {MORE_PICKS.map(choice)}
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={() => setMore(true)}
        >
          {t.public.moreRoles}
        </Button>
      )}
      {picks.includes("other") && (
        <Field
          name="other_role"
          label={t.public.otherRole}
          aria-required
          maxLength={200}
          value={otherRole}
          onChange={(event) => onOtherRole(event.target.value)}
        />
      )}
      <Button
        type="button"
        size="lg"
        className="self-end"
        disabled={
          picks.length === 0 || (picks.includes("other") && !otherRole.trim())
        }
        onClick={onNext}
      >
        {t.public.next}
      </Button>
    </fieldset>
  );
}
