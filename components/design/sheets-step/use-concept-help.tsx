"use client";

import { useState, type ReactNode } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { ProposalPanel } from "@/components/ui/proposal-panel";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { suggestSheetWording } from "@/lib/design/actions/sheet-suggest";
import type { FieldValue } from "@/lib/design/sheet-model";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { designSteps };

const t = fr.designSteps.sheets;

/**
 * « M'aider à l'écrire » on the concept, the one field where the blank page
 * holds: PO proposes two or three sentences from what the Brief créatif says
 * (`suggestSheetWording`, nothing invented, nothing written), the person
 * takes them or puts them aside. `button` goes at the end of the label's
 * line, `panel` (the proposal, or why there is none) under the zone.
 */
export function useConceptHelp(
  projectId: string,
  sheetId: string,
  save: (value: FieldValue) => Promise<WriteResult>,
): { button: ReactNode; panel: ReactNode } {
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const use = useWriteSubmit(() => setText(null), t.saved);
  const ask = async () => {
    setError(null);
    setLoading(true);
    const result = await suggestSheetWording(projectId, sheetId, "concept");
    setLoading(false);
    if (result.ok) setText(result.text);
    else setError(result.error);
  };
  const failure = error ?? use.error;
  return {
    button:
      text === null ? (
        <Button
          variant="outline"
          size="sm"
          aria-busy={loading || undefined}
          onClick={() => !loading && ask()}
        >
          {loading ? t.cards.help.loading : t.cards.help.open}
        </Button>
      ) : null,
    panel: (
      <>
        {text !== null && (
          <ProposalPanel text={text}>
            <Button
              size="sm"
              aria-busy={use.pending || undefined}
              onClick={() => !use.pending && use.run(() => save(text))}
            >
              {t.cards.help.use}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setText(null)}>
              {t.cards.help.dismiss}
            </Button>
          </ProposalPanel>
        )}
        {failure && <FormMessage kind="error">{failure}</FormMessage>}
      </>
    ),
  };
}
