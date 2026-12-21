"use client";

import { cardId } from "@/components/legal/sons/focus";
import { SonGroup } from "@/components/legal/sons/son-group";
import { SonLine, SonLineEditor } from "@/components/legal/sons/son-line";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import {
  isUnset,
  peopleOn,
  rolesIn,
  SON_QUESTIONS,
  type SonLineId,
  type SonQuestionId,
} from "@/lib/legal/intake/son-questions";
import {
  roleErrorKey,
  type DossierNoun,
  type SonCard as Son,
  type SonPerson,
} from "@/lib/legal/intake/sons";
import type { NetworkPersonOption } from "@/lib/network/people-actions";

const fr = { legalCollective };

/** The id of the « Ajouter » of a line of a son (focus comes back to it
 * when a person just added is dropped). */
export const addSlotId = (masterId: string, line: SonLineId) =>
  cardId("sons-add", masterId, line);

/** The person open on a son, and the line it was opened from. */
// `fresh`: a person just added, off the line until « Enregistrer ».
export type OpenLine = { key: string; line: SonLineId; fresh: boolean };

/**
 * A son of « Questions sur les sons » (Sacha, 17/12/2026, proto
 * « juridique-questions-sons », « Lignes par question »): its cover, title
 * and guests, then its three questions as lines (who wrote or composed, who
 * sings or plays, who recorded, mixed or mastered), the people who answer
 * each as pills. One person open at most (`open`), across its line. People
 * with no role yet get a fourth line, « Rôle à choisir ».
 */
export function SonCard({
  son,
  coverUrl,
  editable,
  open,
  errors,
  onOpen,
  onClose,
  onCancel,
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
  open: OpenLine | null;
  errors: Record<string, string>;
  onOpen: (key: string, line: SonLineId) => void;
  // After « Retirer … »: nothing open, the focus on the line's add.
  onClose: () => void;
  // « Annuler »: the person as they were, or gone if just added.
  onCancel: () => void;
  onSave: () => void;
  onChange: (people: SonPerson[]) => void;
  onAdd: (line: SonLineId) => void;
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
  // Whom a person added here most likely is: someone already on the son
  // (« feat. Aya Nour » writing her verse), first in the field.
  const onSon = [
    ...new Set(people.flatMap((p) => (p.contactId ? [p.contactId] : []))),
  ];
  const guests = people
    .filter((p) => p.kind === "guest")
    .map((p) => p.name)
    .join(", ");
  const errorOf = (key: string) => errors[roleErrorKey(son.masterId, key)];
  const lineErrors = (list: SonPerson[]) =>
    Object.fromEntries(list.map((p) => [p.key, errorOf(p.key)]));

  const remove = (person: SonPerson, line: SonLineId) => {
    // On a question's line only that question's roles go; the person leaves
    // the son when none is left. A person saved before is removed at the
    // save; a new one, now.
    const left =
      line === "unset"
        ? []
        : person.roles.filter((r) => !rolesIn(person, line).includes(r));
    if (left.length > 0) set(person.key, { ...person, roles: left });
    else
      set(
        person.key,
        person.itemIds.length > 0 ? { ...person, removed: true } : null,
      );
    onClose();
  };

  // A person added with no role yet sits on the line they were opened from;
  // the others without a role, on « Rôle à choisir ».
  const unset = people.filter(
    (p) => isUnset(p) && !(open?.key === p.key && open.line !== "unset"),
  );
  const lines: Array<{ line: SonLineId; people: SonPerson[] }> = [
    ...SON_QUESTIONS.map((q) => ({
      line: q.id as SonLineId,
      people: peopleOn(people, q.id as SonQuestionId, open),
    })),
    ...(unset.length > 0
      ? [{ line: "unset" as SonLineId, people: unset }]
      : []),
  ];

  return (
    <SonGroup
      label={son.label}
      coverUrl={coverUrl}
      guests={guests || null}
      lines
    >
      {lines.map(({ line, people: onLine }) => (
        <SonLine
          key={line}
          line={line}
          title={t.lines[line]}
          people={onLine}
          openKey={open?.line === line ? open.key : null}
          freshKey={open?.fresh ? open.key : null}
          editable={editable}
          errors={lineErrors(onLine)}
          personId={(key) => cardId("sons-person", son.masterId, key)}
          addId={addSlotId(son.masterId, line)}
          addLabel={t.addLabel(son.label)}
          onOpen={(key) => onOpen(key, line)}
          onAdd={() => onAdd(line)}
          renderEditor={(person) => (
            <SonLineEditor
              person={person}
              line={line}
              fresh={open?.fresh === true && open.key === person.key}
              suggestIds={onSon}
              error={errorOf(person.key)}
              errorId={`${cardId("sons-person", son.masterId, person.key)}-error`}
              removeLabel={
                line === "unset"
                  ? fr.legalCollective.nouns[noun].remove
                  : t.removeFromLine
              }
              onChange={(next) => set(person.key, next)}
              onSave={onSave}
              onCancel={onCancel}
              onRemove={() => remove(person, line)}
              load={load}
            />
          )}
        />
      ))}
    </SonGroup>
  );
}
