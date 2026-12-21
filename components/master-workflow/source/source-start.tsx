"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import {
  FileImport,
  FileImportButton,
} from "@/components/catalog/files/file-import";
import { ChoiceCards } from "@/components/ui/choice-cards";
import type { AudioState } from "@/lib/catalog/title-rules";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import type { MasterStart } from "@/lib/master-workflow/title-audio";
import { setTitleStart } from "@/lib/master-workflow/title-start-actions";

const fr = { masterReceived };

const t = fr.masterReceived.start;

// The state the import offers first for each point of departure.
const IMPORTED: Record<MasterStart, AudioState> = {
  demo: "demo",
  mix: "mix",
  final: "final_master",
};

/**
 * A title without audio yet (subject 12): « D'où part « titre » ? », then
 * the import of that file, its state offered first. The choice only opens
 * the right import: it is kept with the file, once it is added (audit
 * Master du 04/12/2026, M-B4: three radios saved at the click, with no
 * button nor way back). Without the owner's right, the import alone.
 */
export function SourceStart({
  projectId,
  masterId,
  title,
  start,
  canChoose,
  titled = false,
  organizationId,
}: {
  projectId: string;
  masterId: string;
  // As the project names it: « D'où part « Ciel bas » ? ».
  title: string;
  start: MasterStart | null;
  canChoose: boolean;
  // The question is already the step's title (SourceLead): the legend
  // stays for screen readers only.
  titled?: boolean;
  organizationId: string | null;
}) {
  const [shown, setShown] = useState(start);
  const [error, setError] = useState<string | null>(null);
  // The file is there: its point of departure is kept with it.
  const keep = async () => {
    if (!canChoose || !shown || shown === start) return;
    const result = await setTitleStart({ projectId, masterId, start: shown });
    setError(result.ok ? null : result.error);
  };
  return (
    <div className="flex flex-col items-start gap-4">
      {canChoose && (
        <div className="flex w-full flex-col gap-1.5">
          <ChoiceCards
            name={`start-${masterId}`}
            legend={t.legend(title)}
            hideLegend={titled}
            value={shown}
            onChange={setShown}
            choices={[
              { value: "demo", label: t.demo, hint: t.demoHint },
              { value: "mix", label: t.mix, hint: t.mixHint },
              { value: "final", label: t.final, hint: t.finalHint },
            ]}
          />
          <FormMessage kind="error">{error}</FormMessage>
        </div>
      )}
      {organizationId && (shown || !canChoose) && (
        <FileImport
          // A new choice offers its own state first.
          key={shown ?? "none"}
          organizationId={organizationId}
          owner={{ kind: "master", id: masterId }}
          audio={{ defaultState: IMPORTED[shown ?? "demo"] }}
          onAdded={() => void keep()}
        >
          <FileImportButton label={t.import[shown ?? "demo"]} />
        </FileImport>
      )}
    </div>
  );
}
