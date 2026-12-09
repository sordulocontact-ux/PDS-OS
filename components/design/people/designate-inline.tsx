"use client";

import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { OptionSelect } from "@/components/projects/option-select";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { YesNoChoice, type YesNo } from "@/components/ui/yes-no-choice";
import { designateDesignResponsible } from "@/lib/design/actions/home";
import type { Member } from "@/lib/framing/related";
import { designSteps } from "@/lib/i18n/fr/design-steps";

const fr = { designSteps };

/**
 * « Qui prépare la direction artistique * » / « Qui écrit la fiche * »
 * in place (proto crset / frset): the members of the organization, the
 * code's suggestion pre-selected and said under the list, for the
 * responsible créatif « Écrit aussi les fiches · Oui / Non », then
 * « Désigner ». A suggestion is never an assignment. Only an account acts, so only
 * members are listed (CLAUDE.md « Formulaires », exception of the app's
 * accounts).
 */
export function DesignateInline({
  projectId,
  scope,
  sheetId,
  name,
  label,
  members,
  suggestion,
  hint,
  writesSheets,
  done,
  onDone,
}: {
  projectId: string;
  scope: "direction" | "sheet";
  sheetId: string | null;
  name: string;
  label: string;
  members: Member[];
  suggestion: Member | null;
  hint: string;
  // The responsible créatif only: « Écrit aussi les fiches des contenus ·
  // Oui / Non » (assign_design_creative), « Oui » by default.
  writesSheets?: { label: string; yes: string; no: string };
  // Per member: the toast and the result banner (« Nadia Benali désigné
  // responsable… »), written on the server.
  done: Record<string, string>;
  // Called once designated (its modal closes).
  onDone?: () => void;
}) {
  const { pending, error, run } = useWriteSubmit(() => onDone?.(), "");
  const [writes, setWrites] = useState<YesNo>("yes");
  return (
    <form
      className="flex flex-col gap-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        const personId = String(new FormData(e.currentTarget).get(name) ?? "");
        const person = members.find((m) => m.personId === personId);
        if (!person) return;
        run(() =>
          designateDesignResponsible({
            projectId,
            scope,
            sheetId,
            personId,
            ...(writesSheets && { writesSheets: writes === "yes" }),
            done: done[personId] ?? "",
          }),
        );
      }}
    >
      {/* The hint sits under the row, not inside the select's column, so
          « Désigner » lines up with the select itself. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <OptionSelect
          className="min-w-0 flex-1 gap-3"
          name={name}
          label={label}
          required
          items={Object.fromEntries(
            members.filter((m) => m.name).map((m) => [m.personId, m.name]),
          )}
          defaultValue={suggestion?.personId ?? members[0]?.personId ?? null}
        />
        <Button
          type="submit"
          variant="outline"
          className="h-10"
          disabled={pending}
          aria-busy={pending}
        >
          {fr.designSteps.home.creative.designate}
        </Button>
      </div>
      {writesSheets && (
        <div className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-[color:var(--border-hairline)] px-4 py-2">
          <span className="text-body-sm">{writesSheets.label}</span>
          <YesNoChoice
            name={`${name}-writes-sheets`}
            legend={writesSheets.label}
            labels={{ yes: writesSheets.yes, no: writesSheets.no }}
            value={writes}
            onChange={setWrites}
            inline
          />
        </div>
      )}
      {error ? (
        <FieldError id={`${name}-error`}>{error}</FieldError>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </form>
  );
}
