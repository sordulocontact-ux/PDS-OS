"use client";

import { FieldError } from "@/components/auth/form-message";
import { Fold } from "@/components/ui/fold";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import {
  DEP_DR_CHOICES,
  type PhonoSplit,
} from "@/lib/legal/formalities/definition";
import type { Shared } from "@/lib/legal/formalities/phono-lines";
import { CURRENT_SHARING_RULE } from "@/lib/legal/formalities/sharing-rule";

import { DepDrPreview } from "./dep-dr-preview";

const fr = { legalBulletin, legalFormalities };

export type DepDr = { choice?: string; rule?: string; checked?: boolean };

/** The bulletin's rubrique D (JUR-02): two short choices, then the shares the
 * code computes from it, folded; checked by the one confirmation at the foot
 * of the dossier. What DEP and DR are is behind the label's ⓘ. */
export function DepDrField({
  id,
  label,
  value,
  shared,
  disabled,
  error,
  onChange,
}: {
  id: string;
  label: string;
  value: DepDr;
  shared: Shared;
  disabled: boolean;
  error?: string;
  onChange: (value: DepDr) => void;
}) {
  const t = fr.legalFormalities;
  return (
    <div className="flex flex-col gap-2">
      <fieldset disabled={disabled} className="flex flex-col gap-1.5">
        <SegmentedControl
          fill
          aria-label={label}
          aria-describedby={error ? `${id}-dep-dr-error` : undefined}
          options={DEP_DR_CHOICES.map((v) => ({
            value: v,
            label: t.depDrChoices[v].label,
          }))}
          value={DEP_DR_CHOICES.find((v) => v === value.choice) ?? null}
          onChange={(choice) =>
            choice &&
            onChange({
              choice,
              // The rule the preview used is kept with the dossier: a later
              // rule never changes it (JUR-23).
              rule: value.rule ?? CURRENT_SHARING_RULE,
              // Another choice, other shares: confirmed again.
              checked: false,
            })
          }
        />
        <FieldError id={`${id}-dep-dr-error`}>{error}</FieldError>
      </fieldset>
      {value.choice && (
        <DepDrShares
          shared={shared}
          choice={value.choice}
          rule={value.rule ?? null}
        />
      )}
    </div>
  );
}

/** « Voir les parts »: what each one gets, folded. */
export function DepDrShares({
  shared,
  choice,
  rule,
}: {
  shared: Omit<Shared, "split"> & { split: PhonoSplit };
  choice: string;
  rule: string | null;
}) {
  return (
    <Fold summary={fr.legalBulletin.work.seeShares}>
      <DepDrPreview
        {...shared}
        choice={choice}
        ruleId={rule ?? CURRENT_SHARING_RULE}
      />
    </Fold>
  );
}
