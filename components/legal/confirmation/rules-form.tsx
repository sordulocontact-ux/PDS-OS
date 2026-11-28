"use client";

import { useState, useTransition } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { OptionSelect } from "@/components/projects/option-select";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { YesNoChoice } from "@/components/ui/yes-no-choice";
import { legal } from "@/lib/i18n/fr/legal";
import {
  agreementNatureItems,
  isAgreementNature,
} from "@/lib/legal/agreement-nature";
import { saveProjectRules } from "@/lib/legal/confirmation/actions";
import type { ProjectRules } from "@/lib/legal/sacem-titles";

const fr = { legal };

export type RuleField = "sacem" | "natures";

/**
 * The project's common legal choices (PDS MIC 3, 04), said once: « Le dépôt
 * SACEM est-il géré hors PDS ? » and the agreement by default with a guest
 * artist and with a beatmaker. The Cadrage juridique asks each part in its
 * theme (`fields`), the Confirmation changes them all; the others are sent
 * back as they are. A default applies at once to whoever nobody decided
 * for (saveProjectRules).
 */
export function RulesForm({
  projectId,
  rules,
  fields,
  onDone,
  onCancel,
}: {
  projectId: string;
  rules: ProjectRules;
  fields: RuleField[];
  onDone?: () => void;
  // A modal's « Annuler ».
  onCancel?: () => void;
}) {
  const t = fr.legal.rules;
  const [outside, setOutside] = useState(rules.sacemManagedOutside);
  const [artist, setArtist] = useState(rules.artistNature);
  const [beatmaker, setBeatmaker] = useState(rules.beatmakerNature);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const natures = agreementNatureItems();

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          setError(null);
          const result = await saveProjectRules({
            projectId,
            sacemManagedOutside: outside,
            artistNature: artist,
            beatmakerNature: beatmaker,
          });
          if (!result.ok) return setError(result.error);
          // A toast, never a banner (PDS MIC 3: no green band).
          toast.success(
            result.applied > 0 ? t.applied(result.applied) : t.saved,
          );
          onDone?.();
        });
      }}
    >
      {fields.includes("natures") && (
        <div className="grid gap-4 sm:grid-cols-2">
          <OptionSelect
            name="artist-nature"
            label={t.artistQuestion}
            items={natures}
            defaultValue={artist}
            placeholder={t.unset}
            onValueChange={(v) => setArtist(isAgreementNature(v) ? v : null)}
          />
          <OptionSelect
            name="beatmaker-nature"
            label={t.beatmakerQuestion}
            items={natures}
            defaultValue={beatmaker}
            placeholder={t.unset}
            onValueChange={(v) => setBeatmaker(isAgreementNature(v) ? v : null)}
          />
        </div>
      )}
      {fields.includes("sacem") && (
        <div className="flex flex-col gap-2">
          {/* The question is the form's own title in the Cadrage; in the
              modal, said above the choice. */}
          {fields.length > 1 && (
            <p className="text-[length:var(--type-body-sm)] font-medium">
              {t.sacemQuestion}
            </p>
          )}
          <YesNoChoice
            name="sacem-outside"
            legend={t.sacemQuestion}
            labels={t.sacemAnswers}
            value={outside === null ? null : outside ? "yes" : "no"}
            onChange={(v) => setOutside(v === "yes")}
          />
        </div>
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending} aria-busy={pending}>
          {pending ? t.saving : t.save}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={onCancel}
          >
            {t.cancel}
          </Button>
        )}
      </div>
    </form>
  );
}
