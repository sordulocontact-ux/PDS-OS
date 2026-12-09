"use client";

import { PersonCard } from "@/components/legal/sons/person-card";
import { PersonRolesEditor } from "@/components/legal/sons/person-roles-editor";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { needsRole, rolesText, type SonPerson } from "@/lib/legal/intake/sons";
import type { NetworkPersonOption } from "@/lib/network/people-actions";

const fr = { legalCollective };

/**
 * One person of a son in « Questions sur les sons » (proto « Cartes »,
 * 04/12/2026): at rest a card that reads (initials, name, roles; the words
 * PO read them in, after « Dicter ou coller »), a dashed « Rôle à choisir »
 * when they have none; a click opens it across the row with its controls
 * (PersonRolesEditor). A guest is read only: their featuring comes from the
 * creation. `error`: shown from the first try only, on the card.
 */
export function SonPersonCard({
  id,
  person,
  open,
  error,
  editable,
  onOpen,
  onChange,
  onSave,
  onRemove,
  load,
  removeLabel,
}: {
  id: string;
  removeLabel: string;
  person: SonPerson;
  open: boolean;
  error: string | undefined;
  editable: boolean;
  onOpen: () => void;
  onChange: (person: SonPerson) => void;
  onSave: () => void;
  onRemove: () => void;
  load: (fresh?: boolean) => Promise<NetworkPersonOption[]>;
}) {
  const t = fr.legalCollective.people;
  const errorId = `${id}-error`;
  const canOpen = editable && person.kind !== "guest";
  if (open && canOpen)
    return (
      <PersonCard id={id} name={person.name}>
        <PersonRolesEditor
          person={person}
          error={error}
          errorId={errorId}
          onChange={onChange}
          onSave={onSave}
          onRemove={onRemove}
          load={load}
          removeLabel={removeLabel}
        />
      </PersonCard>
    );
  const quote = person.quote ? (
    <span className="text-caption text-[color:var(--text-tertiary)]">
      « {person.quote} »
    </span>
  ) : null;
  const empty = needsRole(person);
  return (
    <PersonCard
      id={id}
      name={person.name}
      text={empty ? undefined : rolesText(person)}
      slot={empty ? t.toChoose : undefined}
      note={quote}
      error={error}
      errorId={errorId}
      onClick={canOpen ? onOpen : undefined}
    />
  );
}
