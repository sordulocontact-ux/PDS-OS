"use client";

import { IconXmark } from "nucleo-sharp-essential";

import { PersonPickerField } from "@/components/network/person-picker-field";
import { OptionSelect } from "@/components/projects/option-select";
import { Button } from "@/components/ui/button";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import type { CreatorDraft } from "@/lib/legal/splits/draft";
import type { SplitPersonOption } from "@/lib/legal/splits/party-actions";
import { isCreatorRole, type CreatorRole } from "@/lib/legal/splits/shares";
import type { SplitKind } from "@/components/legal/splits/use-split-draft";

const fr = { legalSplits };

/** The option a row starts on: its contact, else the credit it came from. */
const refOf = (row: CreatorDraft) =>
  row.contactId
    ? `contact:${row.contactId}`
    : row.creditId
      ? `credit:${row.creditId}`
      : null;

/** One person under « Qui a écrit les paroles ? » or « Qui a composé la
 * musique ? »: picked (the title's credited creators first, then the
 * Réseau), which fills what they did; or only a name, which keeps no link.
 * The role is chosen: author or adapter under the words (spec PDS of
 * 15/12/2026, § 5), composer or arranger under the music; a person who did
 * both is said so. No part here: parts come further down. */
export function SplitEditorRow({
  kind,
  row,
  load,
  errors,
  onPick,
  onRole,
  onRemove,
}: {
  kind: SplitKind;
  row: CreatorDraft;
  load: (fresh?: boolean) => Promise<SplitPersonOption[]>;
  errors: { person?: string; role?: string } | null;
  onPick: (change: Partial<CreatorDraft>, credit: CreatorRole | null) => void;
  onRole: (role: CreatorRole) => void;
  onRemove: () => void;
}) {
  const t = fr.legalSplits.editor;
  const ref = refOf(row);
  const bothRoles = row.role === "author_composer";
  // A person kept by name only cannot be sent the link (spec PDS, § 5).
  const nameOnly = !row.contactId && row.name.trim() !== "";
  return (
    <li className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem_auto] sm:items-start">
      <div className="flex min-w-0 flex-col gap-1">
        <PersonPickerField<SplitPersonOption>
          refName={`ref-${kind}-${row.key}`}
          nameName={`name-${kind}-${row.key}`}
          legend={t.name}
          required
          load={load}
          defaultRef={ref}
          defaultName={ref ? null : row.name || null}
          matchName={false}
          createRoles={["songwriter"]}
          createKind="person"
          refOfContact={(id) => `contact:${id}`}
          onPick={(option, name) =>
            onPick(
              option
                ? {
                    name: option.label,
                    contactId: option.contactId,
                    creditId: option.creditId,
                  }
                : // A name only, or the choice undone: no link is kept.
                  { name, contactId: null, creditId: null },
              option?.role && isCreatorRole(option.role) ? option.role : null,
            )
          }
          error={errors?.person}
        />
        {nameOnly && (
          <p className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
            {t.nameOnly}
          </p>
        )}
      </div>
      {bothRoles ? (
        <p className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)] sm:pt-8">
          {fr.legalSplits.roles.author_composer}
        </p>
      ) : (
        <OptionSelect
          key={row.role ?? "none"}
          name={`role-${kind}-${row.key}`}
          label={t.role}
          required
          items={kind === "music" ? t.musicRoles : t.lyricRoles}
          defaultValue={row.role}
          error={errors?.role}
          onValueChange={(value) => onRole(value as CreatorRole)}
        />
      )}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="sm:mt-6"
        aria-label={t.remove(row.name)}
        onClick={onRemove}
      >
        <IconXmark aria-hidden />
      </Button>
    </li>
  );
}
