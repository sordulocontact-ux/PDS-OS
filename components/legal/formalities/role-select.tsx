"use client";

import { OptionSelect } from "@/components/projects/option-select";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import {
  QUALITIES,
  type Creator,
  type Quality,
} from "@/lib/legal/formalities/definition";

const fr = { legalFormalities };

const PERFORMER = "performer";
type RoleChoice = Quality | typeof PERFORMER;

/** What a participant did: several roles ticked in one menu (Sacha,
 * 09/11/2026), or « Interprète uniquement », which excludes every other. */
export function RoleSelect({
  id,
  label,
  creator,
  disabled,
  error,
  onChange,
}: {
  id: string;
  label: string;
  creator: Creator;
  disabled: boolean;
  error?: string;
  onChange: (change: Partial<Creator>) => void;
}) {
  const t = fr.legalFormalities.roles;
  const chosen: RoleChoice[] = creator.performer_only
    ? [PERFORMER]
    : creator.roles;
  const choose = (next: RoleChoice[]) => {
    const performer = next
      .filter((v) => !chosen.includes(v))
      .includes(PERFORMER);
    onChange({
      // Any choice confirms the main artist's role (never made an author by
      // PDS OS).
      ...(creator.main_artist ? { confirmed: true } : {}),
      performer_only: performer,
      roles: performer
        ? []
        : QUALITIES.filter((q) => (next as string[]).includes(q)),
      // An interpreter alone signs nothing.
      ...(performer
        ? { signs: false }
        : creator.performer_only
          ? { signs: true }
          : {}),
    });
  };
  return (
    <fieldset disabled={disabled} className="contents">
      <OptionSelect
        multiple
        name={id}
        label={label}
        required
        placeholder={t.placeholder}
        error={error}
        items={Object.fromEntries([
          ...QUALITIES.map((q) => [q, t[q]]),
          [PERFORMER, t.performer],
        ])}
        value={chosen}
        onValueChange={(next) => choose(next as RoleChoice[])}
      />
    </fieldset>
  );
}
