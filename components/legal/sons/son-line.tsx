"use client";

import { IconPlus } from "nucleo-sharp-essential";

import { FieldError } from "@/components/auth/form-message";
import { dashedChipClass } from "@/components/legal/sons/person-line";
import { PersonRolesEditor } from "@/components/legal/sons/person-roles-editor";
import { Avatar } from "@/components/ui/avatar";
import { chipClass } from "@/components/ui/name-chip";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import type { ContributorRole } from "@/lib/catalog/master/rules";
import {
  choicesIn,
  rolesIn,
  type SonLineId,
  type SonQuestionId,
} from "@/lib/legal/intake/son-questions";
import { rolesText, type SonPerson } from "@/lib/legal/intake/sons";
import type { NetworkPersonOption } from "@/lib/network/people-actions";
import { cn } from "@/lib/utils";

const fr = { legalCollective };

/** What a person does on one line, in words (« Featuring, Composition »). */
function lineRoles(person: SonPerson, line: SonLineId): string {
  const t = fr.legalCollective.people;
  if (line === "unset") return t.toChoose;
  const own = rolesIn(person, line as SonQuestionId).map((r) => t.roles[r]);
  if (line !== "perform") return own.join(", ");
  if (person.kind === "guest") return [t.featuring, ...own].join(", ");
  if (person.kind === "main") return [t.mainArtist, ...own].join(", ");
  return own.join(", ") || rolesText(person);
}

/**
 * One question of a son, a line (Sacha, 17/12/2026, proto
 * « juridique-questions-sons »): the question on the left, the people who
 * answer it as pills on the right (initials, name, what they do), then
 * « + Ajouter ». A pill opens that person across the line with their
 * controls (PersonRolesEditor, limited to this question's roles); a guest is
 * read only. `errors`: a person's missing role, said under the pills from
 * the first try only.
 */
export function SonLine({
  line,
  title,
  people,
  openKey,
  freshKey,
  editable,
  errors,
  personId,
  addId,
  addLabel,
  onOpen,
  onAdd,
  renderEditor,
}: {
  line: SonLineId;
  title: string;
  people: SonPerson[];
  openKey: string | null;
  // A person just added: in the editor only, their pill comes at
  // « Enregistrer » (Sacha, 17/12/2026).
  freshKey: string | null;
  editable: boolean;
  // The error of each person of the line, by key.
  errors: Record<string, string | undefined>;
  personId: (key: string) => string;
  addId: string;
  addLabel: string;
  onOpen: (key: string) => void;
  onAdd: () => void;
  renderEditor: (person: SonPerson) => React.ReactNode;
}) {
  const t = fr.legalCollective.people;
  const open = people.find((p) => p.key === openKey) ?? null;
  const shown = people.filter((p) => p.name.trim() && p.key !== freshKey);
  const failing = people.filter((p) => p.key !== openKey && errors[p.key]);
  return (
    <div className="flex min-w-0 flex-col">
      <div
        className="grid min-w-0 gap-x-6 gap-y-2 px-4 py-3 @2xl:grid-cols-[minmax(12rem,18rem)_1fr]"
        data-missing={failing.length > 0 ? "" : undefined}
      >
        <h4
          className={cn(
            "flex min-h-[1.875rem] items-center text-body-md font-medium",
            failing.length > 0 && "text-error",
          )}
        >
          {title}
        </h4>
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {shown.map((person) => {
              const roles = lineRoles(person, line);
              const body = (
                <>
                  <Avatar
                    name={person.name}
                    pictureUrl={null}
                    className="size-6 bg-[var(--surface-raised)]"
                  />
                  <span className="truncate">{person.name}</span>
                  {roles && (
                    <span className="truncate font-normal text-[color:var(--text-secondary)]">
                      {roles}
                    </span>
                  )}
                </>
              );
              const shape = cn(chipClass, "pr-3 pl-[3px]");
              if (!editable || person.kind === "guest")
                return (
                  <span key={person.key} className={shape}>
                    {body}
                  </span>
                );
              const isOpen = openKey === person.key;
              return (
                <button
                  key={person.key}
                  type="button"
                  id={isOpen ? undefined : personId(person.key)}
                  aria-expanded={isOpen}
                  onClick={() => onOpen(person.key)}
                  className={cn(
                    shape,
                    "cursor-pointer transition-colors hover:bg-[var(--surface-pressed)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--selection)]",
                    errors[person.key] && "ring-1 ring-error",
                    isOpen && "bg-[var(--surface-pressed)]",
                  )}
                >
                  {body}
                </button>
              );
            })}
            {editable && !(open && open.key === freshKey) && (
              <button
                id={addId}
                type="button"
                aria-label={addLabel}
                onClick={onAdd}
                className={cn(
                  dashedChipClass,
                  "cursor-pointer transition-colors hover:border-[color:var(--border-hover)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--selection)]",
                )}
              >
                <IconPlus aria-hidden className="size-3.5" />
                {t.addShort}
              </button>
            )}
          </div>
          {failing.slice(0, 1).map((person) => (
            <FieldError key={person.key} id={`${personId(person.key)}-error`}>
              {`${person.name} : ${errors[person.key]}`}
            </FieldError>
          ))}
        </div>
      </div>
      {open && (
        <div id={personId(open.key)} className="px-4 pb-4">
          <div className="flex min-w-0 flex-col gap-3 rounded-lg bg-[var(--control-bg-soft)] p-4">
            {renderEditor(open)}
          </div>
        </div>
      )}
    </div>
  );
}

/** The editor of an open person on a line (their roles of that question). */
export function SonLineEditor({
  person,
  line,
  fresh,
  suggestIds,
  error,
  errorId,
  removeLabel,
  onChange,
  onSave,
  onCancel,
  onRemove,
  load,
}: {
  person: SonPerson;
  line: SonLineId;
  fresh: boolean;
  suggestIds?: readonly string[];
  error: string | undefined;
  errorId: string;
  removeLabel: string;
  onChange: (person: SonPerson) => void;
  onSave: () => void;
  onCancel: () => void;
  onRemove: () => void;
  load: (fresh?: boolean) => Promise<NetworkPersonOption[]>;
}) {
  const choices: readonly ContributorRole[] | undefined =
    line === "unset" ? undefined : choicesIn(line, person.roles);
  return (
    <PersonRolesEditor
      person={person}
      fresh={fresh}
      suggestIds={suggestIds}
      choices={choices}
      error={error}
      errorId={errorId}
      onChange={onChange}
      onSave={onSave}
      onCancel={onCancel}
      onRemove={onRemove}
      load={load}
      removeLabel={removeLabel}
    />
  );
}
