"use client";

import { useOptimistic, useState, useTransition } from "react";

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
 * A title without audio yet (subject 12): « D'où part « titre » ? », asked
 * once and kept (the owner), then the import of that file, its state
 * offered first. Without the owner's right, the import alone.
 */
export function SourceStart({
  projectId,
  masterId,
  title,
  start,
  canChoose,
  organizationId,
}: {
  projectId: string;
  masterId: string;
  // As the project names it: « D'où part « Ciel bas » ? ».
  title: string;
  start: MasterStart | null;
  canChoose: boolean;
  organizationId: string | null;
}) {
  const [shown, setShown] = useOptimistic(start);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const choose = (value: MasterStart) =>
    startTransition(async () => {
      setError(null);
      setShown(value);
      const result = await setTitleStart({ projectId, masterId, start: value });
      if (!result.ok) setError(result.error);
    });
  return (
    <div className="flex flex-col items-start gap-4">
      {canChoose && (
        <div className="flex w-full flex-col gap-1.5">
          <ChoiceCards
            name={`start-${masterId}`}
            legend={t.legend(title)}
            variant="list"
            value={shown}
            onChange={choose}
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
        >
          <FileImportButton label={t.import[shown ?? "demo"]} />
        </FileImport>
      )}
    </div>
  );
}
