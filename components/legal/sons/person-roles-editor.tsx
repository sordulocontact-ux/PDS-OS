"use client";

import { FieldError } from "@/components/auth/form-message";
import { ContributorPersonField } from "@/components/catalog/master-page/contributor-person-field";
import { Button } from "@/components/ui/button";
import { FilterChip } from "@/components/ui/filter-chip";
import { creditRolesOf } from "@/lib/catalog/master/contributor-groups";
import type { ContributorRole } from "@/lib/catalog/master/rules";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { roleChoices, type SonPerson } from "@/lib/legal/intake/sons";
import type { NetworkPersonOption } from "@/lib/network/people-actions";

const fr = { legalCollective };

/**
 * The controls of a person's open card (« Questions sur les sons »): a
 * person just added is chosen in the Réseau (PersonPickerField, created in
 * a modal if new; their Réseau roles pre-tick the chips), the field staying
 * to change the choice until « Enregistrer » puts them on the line (Sacha,
 * 17/12/2026); then their roles to tick. At the foot, the app's order:
 * « Retirer … » apart on the left (never the main artist, never a person
 * just added), « Annuler » then « Enregistrer » on the right. `error`: from
 * the first try only.
 */
export function PersonRolesEditor({
  person,
  error,
  errorId,
  onChange,
  fresh,
  suggestIds,
  onSave,
  onCancel,
  onRemove,
  load,
  removeLabel,
  choices,
}: {
  person: SonPerson;
  // Just added: chosen here, not on the line yet.
  fresh: boolean;
  // The son's people, listed first in the field.
  suggestIds?: readonly string[];
  // The roles to tick (a question's family); all the credit roles when absent.
  choices?: readonly ContributorRole[];
  // « Retirer de ce son » / « Retirer de ce titre » (DossierNoun).
  removeLabel: string;
  error: string | undefined;
  errorId: string;
  onChange: (person: SonPerson) => void;
  onSave: () => void;
  onCancel: () => void;
  onRemove: () => void;
  load: (fresh?: boolean) => Promise<NetworkPersonOption[]>;
}) {
  const t = fr.legalCollective.people;
  const toggle = (role: ContributorRole) =>
    onChange({
      ...person,
      roles: person.roles.includes(role)
        ? person.roles.filter((r) => r !== role)
        : [...person.roles, role],
    });
  const choose = fresh && person.kind === "added";
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {choose && (
        <ContributorPersonField
          defaultName={person.name.trim() || null}
          defaultContactId={person.contactId}
          roles={person.roles}
          load={load}
          fieldPrefix={`${person.key}-`}
          error={error}
          suggestIds={suggestIds}
          onPick={(option, name) =>
            onChange({
              ...person,
              name,
              contactId: option?.id ?? null,
              // What the Réseau says they do, to correct (never retyped).
              roles:
                person.roles.length > 0
                  ? person.roles
                  : creditRolesOf(option?.roles ?? []),
            })
          }
        />
      )}
      <div
        role="group"
        aria-label={t.rolesOf(person.name || t.person)}
        aria-describedby={error && !choose ? errorId : undefined}
        className="flex flex-wrap gap-1.5"
      >
        {(choices ?? roleChoices(person.roles)).map((role) => (
          <FilterChip
            key={role}
            pressed={person.roles.includes(role)}
            onClick={() => toggle(role)}
          >
            {t.roles[role]}
          </FilterChip>
        ))}
      </div>
      {!choose && <FieldError id={errorId}>{error}</FieldError>}
      <div className="flex flex-wrap items-center gap-2">
        {!fresh && person.kind !== "main" && (
          <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
            {removeLabel}
          </Button>
        )}
        <span className="ml-auto flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onCancel}>
            {t.cancel}
          </Button>
          <Button type="button" size="sm" onClick={onSave}>
            {t.save}
          </Button>
        </span>
      </div>
    </div>
  );
}
