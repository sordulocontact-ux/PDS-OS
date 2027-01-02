"use client";

import { FormMessage } from "@/components/auth/form-message";
import { goToField } from "@/components/shell/journey/go-to-field";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { recordBrief } from "@/lib/master-workflow/brief-fact-actions";
import { missingSentence } from "@/lib/master-workflow/brief-rules";

import { useBriefTried } from "./brief-tried";

const fr = { masterBrief };

const t = fr.masterBrief;

/** A field the Brief still lacks: its row's anchor and its words. */
export type BriefMissingField = { field: string; label: string };

/**
 * « Enregistrer le Brief »: never disabled. Refused (CLAUDE.md
 * « Formulaires » 4): every missing field in red with its reason, the
 * message counting them above the button, the page taken to the first
 * one, opened and focused. Once recorded, the button only comes back when
 * a fact has changed since — otherwise the Brief says it is done and how
 * to change it.
 */
export function BriefRecord({
  projectId,
  recorded,
  dirty,
  missing,
}: {
  projectId: string;
  recorded: boolean;
  dirty: boolean;
  missing: BriefMissingField[];
}) {
  const submit = useWriteSubmit(() => undefined, t.recorded);
  const [tried, setTried] = useBriefTried();
  if (recorded && !dirty)
    return (
      <p className="text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]">
        {t.upToDate}
      </p>
    );
  const lacking = tried ? missingSentence(missing.map((m) => m.label)) : null;
  return (
    <div className="flex flex-col gap-2">
      <FormMessage kind="error">
        {lacking ?? (submit.pending ? null : submit.error)}
      </FormMessage>
      <Button
        type="button"
        className="self-start"
        disabled={submit.pending}
        aria-busy={submit.pending || undefined}
        onClick={() => {
          setTried(true);
          // Always asked of the server: the click that leaves a field just
          // filled comes before its save is read back, and the queued action
          // reads the Brief as saved.
          submit.run(async () => {
            const result = await recordBrief(projectId);
            if (!result.ok && missing[0]) goToField(missing[0].field);
            return result;
          });
        }}
      >
        {submit.pending ? t.recording : recorded ? t.recordChanges : t.record}
      </Button>
    </div>
  );
}
