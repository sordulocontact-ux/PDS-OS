"use client";

import { FieldError } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { Button } from "@/components/ui/button";
import { FilterChip } from "@/components/ui/filter-chip";
import { AGREEMENT_NATURES } from "@/lib/legal/agreement-nature";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import type { SlotChoice } from "@/lib/legal/confirmation/sons";

const fr = { legalCollective };

/**
 * The controls of an exception's open card (the Confirmation, proto
 * « Cartes », 04/12/2026): the natures and « Pas d'accord nécessaire » as
 * chips, one chosen; « Pas d'accord » asks why, under them (required:
 * never without its reason); « Annuler » puts back what was chosen before,
 * « Enregistrer » closes the card or says what it lacks. `error`: the
 * missing choice or reason, said in red in place.
 */
export function AgreementEditor({
  id,
  name,
  choice,
  error,
  onChange,
  onCancel,
  onSave,
}: {
  id: string;
  name: string;
  choice: SlotChoice | undefined;
  error: string | undefined;
  onChange: (choice: SlotChoice) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  const t = fr.legalCollective.confirmation;
  const errorId = `${id}-error`;
  const none = choice?.decision === "not_needed";
  const reasonError = none ? error : undefined;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div
        role="group"
        aria-label={t.slotLabel(name)}
        aria-describedby={error && !none ? errorId : undefined}
        className="flex flex-wrap gap-1.5"
      >
        {AGREEMENT_NATURES.map((nature) => (
          <FilterChip
            key={nature}
            pressed={
              choice?.decision === "agreement" && choice.nature === nature
            }
            onClick={() => onChange({ decision: "agreement", nature })}
          >
            {t.natures[nature]}
          </FilterChip>
        ))}
        <FilterChip
          pressed={none}
          onClick={() =>
            onChange({
              decision: "not_needed",
              reason: choice?.decision === "not_needed" ? choice.reason : "",
            })
          }
        >
          {t.noAgreement}
        </FilterChip>
      </div>
      {!none && <FieldError id={errorId}>{error}</FieldError>}
      {none && (
        <TextareaField
          id={`${id}-reason`}
          name={`${id}-reason`}
          label={t.reason}
          required
          rows={2}
          maxLength={500}
          value={choice.reason}
          error={reasonError}
          onChange={(event) =>
            onChange({ decision: "not_needed", reason: event.target.value })
          }
        />
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          {t.cancel}
        </Button>
        <Button type="button" size="sm" onClick={onSave}>
          {t.save}
        </Button>
      </div>
    </div>
  );
}
