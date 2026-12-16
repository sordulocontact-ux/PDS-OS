"use client";

import { Field } from "@/components/auth/field";
import { PersonPickerField } from "@/components/network/person-picker-field";
import { OptionSelect } from "@/components/projects/option-select";
import { ChipChoice } from "@/components/ui/chip-choice";
import { FormRow } from "@/components/ui/form-row";
import { pointsText } from "@/lib/deals/term-format";
import {
  RIGHTS_PUBLISHERS,
  RIGHTS_ROLES,
  RIGHTS_STATUSES,
  type RightsRole,
} from "@/lib/deals/term-rights";
import {
  draftRest,
  hasEditorial,
  type RightsDraft,
  type RightsErrors,
} from "@/lib/deals/term-rights-input";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { listNetworkPeople } from "@/lib/network/people-actions";
import { cn } from "@/lib/utils";

const fr = { dealTerms };
const t = fr.dealTerms.rights;

const items = <K extends string>(
  keys: readonly K[],
  labels: Record<K, string>,
) => keys.map((key) => ({ value: key, label: labels[key] }));

/**
 * « Droits d'auteur et édition de l'artiste » in its form (spec PDS of
 * 15/12/2026, § 4): the artist's role, its share out of 100 (PHONO points,
 * the base in the label), its publisher (none, PDS, another one of the
 * Réseau by `PersonPickerField`, to confirm) and the editorial share, its
 * status, then « Reste à attribuer » computed while typing — never blocked
 * under 100, the exact excess in red over it. Controlled: the form holds
 * the draft and says each field's error.
 */
export function TermRightsFields({
  id,
  draft,
  onChange,
  errors,
}: {
  id: string;
  draft: RightsDraft;
  onChange: (draft: RightsDraft) => void;
  errors: RightsErrors;
}) {
  const set = (patch: Partial<RightsDraft>) => onChange({ ...draft, ...patch });
  const rest = draftRest(draft);
  return (
    <>
      <OptionSelect
        id={`${id}-role`}
        name="role"
        label={t.role}
        required
        items={Object.fromEntries(RIGHTS_ROLES.map((r) => [r, t.roles[r]]))}
        defaultValue={draft.role}
        onValueChange={(role) => set({ role: role as RightsRole })}
        error={errors.role}
      />
      <Field
        id={`${id}-creator`}
        name="creator"
        label={t.creator}
        required
        inputMode="decimal"
        autoComplete="off"
        suffix={t.suffix}
        value={draft.creator}
        onChange={(e) => set({ creator: e.target.value })}
        error={errors.creator}
      />
      <ChipChoice
        name="publisher"
        legend={t.publisher}
        required
        options={items(RIGHTS_PUBLISHERS, t.publishers)}
        value={draft.publisher}
        onChange={(publisher) =>
          set({
            publisher,
            ...(publisher === "none" ? { editorial: "" } : {}),
            ...(publisher !== "other" ? { contact: null } : {}),
          })
        }
        error={errors.publisher}
      />
      {draft.publisher === "other" && (
        <PersonPickerField
          refName="publisherId"
          nameName="publisherName"
          legend={t.contact}
          load={listNetworkPeople}
          defaultRef={draft.contact?.id ?? null}
          defaultName={draft.contact?.name ?? null}
          createRoles={["publisher"]}
          createKind="organization"
          refOfContact={(contactId) => contactId}
          allowNameOnly={false}
          required
          error={errors.contact}
          onPick={(option) =>
            set({
              contact: option ? { id: option.id, name: option.label } : null,
            })
          }
        />
      )}
      {hasEditorial(draft) && (
        <Field
          id={`${id}-editorial`}
          name="editorial"
          label={t.editorial}
          inputMode="decimal"
          autoComplete="off"
          suffix={t.suffix}
          value={draft.editorial}
          onChange={(e) => set({ editorial: e.target.value })}
          error={errors.editorial}
        />
      )}
      <ChipChoice
        name="status"
        legend={t.status}
        required
        options={items(RIGHTS_STATUSES, t.statuses)}
        value={draft.status}
        onChange={(status) => set({ status })}
        error={errors.status}
      />
      <FormRow label={t.rest} error={errors.rest} errorId={`${id}-rest-error`}>
        {/* The excess said once: live while typing, by the error after a
            try (Sacha 15/12/2026, never the same message twice). */}
        {!errors.rest && (
          <span
            aria-live="polite"
            className={cn(
              "text-body-md font-semibold",
              rest < 0 && "text-error",
            )}
          >
            {rest >= 0 ? pointsText(rest) : t.excess(pointsText(-rest) ?? "")}
          </span>
        )}
      </FormRow>
    </>
  );
}
