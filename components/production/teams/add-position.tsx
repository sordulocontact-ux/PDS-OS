"use client";

import { IconPlus, IconXmark } from "nucleo-sharp-essential";
import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { roleLabel } from "@/components/production/teams/need-label";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SavedInput } from "@/components/ui/saved-input";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { productionNeeds } from "@/lib/i18n/fr/production-needs";
import { addProductionNeed } from "@/lib/production/needs-actions";
import {
  FAMILY_ROLES,
  type NeedFamily,
  type NeedSuggestion,
} from "@/lib/production/roles";

const t = productionNeeds;

/** The last line of a team: « Ajouter un poste » from its list, then PO's
 * suggestions; a click adds the position for one person, its line then says
 * the rest. « Autre » asks its name first. */
export function AddPosition({
  projectId,
  sheetId,
  family,
  suggestions,
}: {
  projectId: string;
  sheetId: string;
  family: NeedFamily;
  suggestions: NeedSuggestion[];
}) {
  const [naming, setNaming] = useState(false);
  const { pending, error, run } = useWriteSubmit(undefined, t.add.done);
  const add = (roleKey: string, label = "") =>
    addProductionNeed({
      projectId,
      sheetId,
      family,
      roleKey,
      label,
      speciality: "",
      headcount: 1,
      note: "",
    });
  return (
    <li className="flex flex-wrap items-center gap-2 px-5 py-3">
      {naming ? (
        <span className="flex w-full max-w-sm items-start gap-1">
          <SavedInput
            id={`position-new-${family}`}
            label={t.fields.label}
            value=""
            maxLength={120}
            placeholder={t.fields.labelPlaceholder}
            autoFocus
            doneMessage={t.add.done}
            onSave={async (label) => {
              const result = await add("other", label);
              if (result.ok) setNaming(false);
              return result;
            }}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label={t.cancel}
            onClick={() => setNaming(false)}
          >
            <IconXmark aria-hidden />
          </Button>
        </span>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                size="sm"
                disabled={pending}
                aria-label={t.add.to(t.families[family])}
              />
            }
          >
            <IconPlus aria-hidden />
            {t.add.open}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {FAMILY_ROLES[family].map((roleKey) => (
              <DropdownMenuItem
                key={roleKey}
                onClick={() =>
                  roleKey === "other"
                    ? setNaming(true)
                    : run(() => add(roleKey))
                }
              >
                {roleLabel(roleKey)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {suggestions.map((s) => {
        const role = roleLabel(s.roleKey);
        const reason = t.suggestions.reasons[s.because];
        return (
          <Button
            key={s.roleKey}
            variant="outline"
            size="sm"
            className="rounded-pill border-dashed"
            disabled={pending}
            aria-label={t.suggestions.open(role, reason)}
            onClick={() => run(() => add(s.roleKey))}
          >
            <IconPlus aria-hidden />
            {role}
            <span className="text-muted-foreground">{reason}</span>
          </Button>
        );
      })}
      <FormMessage kind="error" className="w-full">
        {error}
      </FormMessage>
    </li>
  );
}
