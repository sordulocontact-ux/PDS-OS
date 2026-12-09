"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { OptionSelect } from "@/components/projects/option-select";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { chooseGuestTemplate } from "@/lib/legal/confirmation/guest-template-actions";
import type { RuleTemplate } from "@/lib/legal/confirmation/guest-template";

const fr = { legalCollective, legalContracts };

const note = "text-caption text-[color:var(--text-secondary)]";

/**
 * The template under the rule « Invité en featuring → Participation »
 * (Sacha, 03/12/2026), on its card: chosen once by the direction from the
 * library's validated templates, « Valider le modèle »; anyone else reads
 * whom it waits for. The dossier never waits for it.
 */
export function GuestTemplateRule({
  projectId,
  template,
  options,
  canChoose,
  direction,
}: {
  projectId: string;
  template: RuleTemplate | null;
  options: Array<{ id: string; label: string }>;
  canChoose: boolean;
  // Who chooses it (« Claire Morel »).
  direction: string;
}) {
  const t = fr.legalCollective.confirmation;
  const [chosen, setChosen] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const { pending, error, run } = useWriteSubmit(undefined, t.templateSaved);

  if (template)
    return (
      <span className={note}>{`${template.name} · v${template.version}`}</span>
    );
  if (!canChoose)
    return <span className={note}>{t.templateWaiting(direction)}</span>;
  if (options.length === 0)
    return (
      <span className={note}>{fr.legalContracts.agreements.noTemplate}</span>
    );
  const save = () => {
    setTried(true);
    if (!chosen) return;
    run(() => chooseGuestTemplate(projectId, chosen));
  };
  return (
    <div className="flex min-w-0 flex-col gap-3 pt-1">
      <OptionSelect
        id="guest-template"
        name="guest-template"
        label={t.template}
        required
        placeholder={t.template}
        items={Object.fromEntries(options.map((o) => [o.id, o.label]))}
        defaultValue={chosen}
        onValueChange={(value) => setChosen(value)}
        error={tried && !chosen ? t.templateMissing : undefined}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={save}
      >
        {pending ? t.templateSaving : t.templateSave}
      </Button>
    </div>
  );
}
