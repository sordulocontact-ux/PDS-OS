"use client";

import { IconNodes, IconPhone, IconSuitcase5 } from "nucleo-sharp-essential";
import { useOptimistic, useRef } from "react";

import { FieldError } from "@/components/auth/form-message";
import { PersonPickList } from "@/components/network/person-pick-list";
import { muted } from "@/components/projects/titles/recap-facts";
import { EMPTY_CELL } from "@/components/ui/data-table";
import { PersonSelect } from "@/components/ui/person-select";
import {
  SHEET_LINK,
  SheetLine,
  SheetLines,
} from "@/components/ui/record-sheet";
import { SavedInput } from "@/components/ui/saved-input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { ViewLink } from "@/components/ui/view-link";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import {
  listNetworkPeople,
  type NetworkPersonOption,
} from "@/lib/network/people-actions";
import {
  setContactPhone,
  setParticipationContact,
} from "@/lib/projects/participation-actions";
import {
  CONTACT_KINDS,
  contactLabelOf,
  type ContactKind,
  type RecapContact,
} from "@/lib/projects/recap-rules";

const fr = { projectTitles };

/**
 * Who to call for an artist of a collective, changed where it is read
 * (01/01/2027, in place of « Contact de l'artiste » in its window): the
 * contact of the Réseau in its selector (or a new one, added there), what
 * they are for the artist, their number, kept in the Réseau. Each saved
 * alone.
 */
export function ContactFields({
  projectId,
  participationId,
  artist,
  contact,
  canManage,
  canEditPhone,
  canEditNetwork,
}: {
  projectId: string;
  participationId: string;
  artist: string;
  contact: RecapContact | null;
  // Chooses the contact and its role (who writes the title).
  canManage: boolean;
  canEditPhone: boolean;
  // Adds a contact to the Réseau.
  canEditNetwork: boolean;
}) {
  const s = fr.projectTitles.board.sheet.lines;
  const c = fr.projectTitles.recap.contact;
  // Their roles in the Réseau say what the one chosen is for the artist.
  const people = useRef<NetworkPersonOption[]>([]);
  const [kind, showKind] = useOptimistic<ContactKind | null>(
    contact?.kind ?? null,
  );
  const { error, run } = useWriteSubmit(undefined, c.picked);
  const set = (contactId: string | null, next: ContactKind) =>
    setParticipationContact({
      projectId,
      participationId,
      contactId,
      label: contactId ? contactLabelOf(next) : null,
    });
  const contactId = contact?.contactId ?? null;
  return (
    <>
      <SheetLines>
        <SheetLine icon={IconNodes} label={s.name} field={canManage}>
          {canManage ? (
            <PersonSelect
              id={`contact-${participationId}`}
              value={contact ? { name: contact.name, sub: "" } : null}
              placeholder={c.choose}
              label={c.of(artist)}
            >
              {(hold) => (
                <PersonPickList
                  menu
                  load={async () => {
                    people.current = await listNetworkPeople();
                    return people.current;
                  }}
                  selectedId={contactId}
                  createRoles={["manager"]}
                  canCreate={canEditNetwork}
                  onCreating={hold}
                  done={c.picked}
                  onChoose={(id) => {
                    const roles = people.current.find(
                      (person) => person.id === id,
                    )?.roles;
                    return set(
                      id,
                      roles?.includes("manager") ? "manager" : "other",
                    );
                  }}
                  clear={
                    contact?.source === "participation"
                      ? { label: c.clear, run: () => set(null, "other") }
                      : undefined
                  }
                />
              )}
            </PersonSelect>
          ) : (
            contact && (
              <ViewLink href={contact.href} className={SHEET_LINK}>
                {contact.name}
              </ViewLink>
            )
          )}
        </SheetLine>
        {contact && (
          <SheetLine
            icon={IconSuitcase5}
            label={s.role}
            field={canManage && contactId !== null}
          >
            {canManage && contactId ? (
              <SegmentedControl<ContactKind>
                aria-label={c.role}
                value={kind}
                onChange={(next) =>
                  next &&
                  next !== kind &&
                  run(async () => {
                    showKind(next);
                    return set(contactId, next);
                  }, c.roleSaved)
                }
                options={CONTACT_KINDS.map((value) => ({
                  value,
                  label: c.kinds[value],
                }))}
              />
            ) : (
              (contact.role ?? c.label)
            )}
          </SheetLine>
        )}
        {contact && (
          <SheetLine
            icon={IconPhone}
            label={s.phone}
            field={canEditPhone && contactId !== null}
          >
            {contact.hidden ? (
              <span className={muted}>{c.hidden}</span>
            ) : canEditPhone && contactId ? (
              <SavedInput
                key={contactId}
                id={`contact-phone-${participationId}`}
                label={c.phone(contact.name)}
                type="tel"
                value={contact.phone ?? ""}
                maxLength={40}
                doneMessage={fr.projectTitles.recap.phoneChanged}
                onSave={(phone) =>
                  setContactPhone({ projectId, contactId, phone })
                }
              />
            ) : (
              (contact.phone ?? <span className={muted}>{EMPTY_CELL}</span>)
            )}
          </SheetLine>
        )}
      </SheetLines>
      <FieldError id={`contact-${participationId}-error`}>
        {error ?? undefined}
      </FieldError>
    </>
  );
}
