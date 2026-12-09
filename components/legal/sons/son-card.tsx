"use client";

import { cardId } from "@/components/legal/sons/focus";
import { SonGroup } from "@/components/legal/sons/son-group";
import { SonPersonCard } from "@/components/legal/sons/son-person";
import { FactSlot } from "@/components/ui/fact-card";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import {
  roleErrorKey,
  type DossierNoun,
  type SonCard as Son,
  type SonPerson,
} from "@/lib/legal/intake/sons";
import type { NetworkPersonOption } from "@/lib/network/people-actions";

const fr = { legalCollective };

/** The id of the « Ajouter une personne » slot of a son (focus comes back
 * to it when a person just added is dropped). */
export const addSlotId = (masterId: string) =>
  cardId("sons-add", masterId, "slot");

/**
 * A son of « Questions sur les sons » (proto « Cartes », 04/12/2026): its
 * cover, title and guests, a card per person (one open at most, `openKey`),
 * then the dashed « Ajouter une personne » that adds someone from the
 * Réseau (the new card opens on the choice, then their roles); hidden while
 * that new card is open.
 */
export function SonCard({
  son,
  coverUrl,
  editable,
  openKey,
  errors,
  onOpen,
  onClose,
  onSave,
  onChange,
  onAdd,
  load,
  noun,
}: {
  son: Son;
  noun: DossierNoun;
  coverUrl: string | null;
  editable: boolean;
  openKey: string | null;
  errors: Record<string, string>;
  onOpen: (key: string) => void;
  // After « Retirer de ce son » (« de ce titre »): nothing open, the focus
  // on the slot.
  onClose: () => void;
  onSave: () => void;
  onChange: (people: SonPerson[]) => void;
  onAdd: () => void;
  load: (fresh?: boolean) => Promise<NetworkPersonOption[]>;
}) {
  const t = fr.legalCollective.people;
  const set = (key: string, next: SonPerson | null) =>
    onChange(
      son.people.flatMap((p) =>
        p.key !== key ? [p] : next === null ? [] : [next],
      ),
    );
  const people = son.people.filter((person) => !person.removed);
  const guests = people
    .filter((p) => p.kind === "guest")
    .map((p) => p.name)
    .join(", ");
  const adding = people.some(
    (p) => p.key === openKey && p.kind === "added" && !p.name.trim(),
  );
  return (
    <SonGroup label={son.label} coverUrl={coverUrl} guests={guests || null}>
      {people.map((person) => (
        <SonPersonCard
          key={person.key}
          id={cardId("sons-person", son.masterId, person.key)}
          person={person}
          open={openKey === person.key}
          error={errors[roleErrorKey(son.masterId, person.key)]}
          editable={editable}
          onOpen={() => onOpen(person.key)}
          onSave={onSave}
          onChange={(next) => set(person.key, next)}
          onRemove={() => {
            // A person saved before is removed at the save; a new one, now.
            set(
              person.key,
              person.itemIds.length > 0 ? { ...person, removed: true } : null,
            );
            onClose();
          }}
          load={load}
          removeLabel={fr.legalCollective.nouns[noun].remove}
        />
      ))}
      {editable && !adding && (
        <FactSlot
          id={addSlotId(son.masterId)}
          label={t.add}
          actionText={t.addAction}
          emptyLabel={t.addAction}
          actionLabel={t.addLabel(son.label)}
          onClick={onAdd}
        />
      )}
    </SonGroup>
  );
}
