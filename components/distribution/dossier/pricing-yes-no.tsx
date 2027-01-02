"use client";

import { useState } from "react";

import {
  dossierAnchor,
  useDossierError,
} from "@/components/distribution/dossier/dossier-try";
import { useSaveParam } from "@/components/distribution/dossier/use-save-param";
import { SettingsRow } from "@/components/settings/settings-row";
import { DatePicker } from "@/components/ui/date-picker";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { YesNoChoice } from "@/components/ui/yes-no-choice";
import type { ParamsData } from "@/lib/distribution/params-view";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distributionJourney };

const t = fr.distributionJourney.params;

/**
 * Précommande or Écoute en avant-première as a row: « Oui | Non », always in
 * sight, and with « Oui » its date beside it. « Non » is saved at once; « Oui »
 * is saved with its date, which must come before the release (checked by the
 * server too). The pre-order PDS OS read in the Stratégie is proposed with
 * its date, an ⓘ says so; the sending writes it.
 */
export function PricingYesNo({
  data,
  field,
}: {
  data: ParamsData;
  field: "preorder" | "prelisten";
}) {
  const on = field === "preorder" ? "preorderOn" : "prelistenOn";
  const saved = data.params[field];
  const proposal =
    field === "preorder" && saved === null ? data.preorderProposal : null;
  const [value, setValue] = useState<"yes" | "no" | null>(
    saved === null ? (proposal ? "yes" : null) : saved ? "yes" : "no",
  );
  const [refused, setRefused] = useState<string | null>(null);
  const missing = useDossierError(`param:${field}`);
  const save = useSaveParam(data, field);
  const day = data.params[on] ?? proposal?.date ?? "";
  const id = dossierAnchor(`param:${field}`);
  const error =
    refused ??
    save.error ??
    (missing && value === "yes" ? t.errors.date : missing) ??
    (value === "yes" && !day ? t.errors.date : undefined);
  const pick = (date: string) => {
    if (!date || date === data.params[on]) return;
    if (data.releaseDate && date >= data.releaseDate)
      return setRefused(
        t.errors[field === "preorder" ? "preorderLate" : "prelistenLate"](
          data.releaseDay ?? "",
        ),
      );
    setRefused(null);
    save.run({ [field]: "yes", [on]: date });
  };
  return (
    <SettingsRow
      label={t.labels[field]}
      required
      hint={proposal ? <FactSourceHint label={proposal.source} /> : undefined}
      error={error}
      errorId={`${id}-error`}
    >
      <div id={id} className="flex flex-wrap items-center justify-end gap-2">
        {value === "yes" && (
          <DatePicker
            key={day}
            defaultValue={day}
            max={data.releaseDate ?? undefined}
            aria-label={field === "preorder" ? t.preorderOn : t.prelistenOn}
            aria-required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="h-10 w-48 tabular-nums"
            onChange={(e) => pick(e.target.value)}
          />
        )}
        <YesNoChoice
          inline
          name={`dossier-${field}`}
          legend={t.labels[field]}
          labels={{ yes: t.yes, no: t.no }}
          value={value}
          disabled={save.pending}
          invalid={Boolean(error) && value === null}
          describedBy={error ? `${id}-error` : undefined}
          onChange={(next) => {
            if (next === "later" || next === value) return;
            setValue(next);
            setRefused(null);
            // « Oui » is kept, its date asked in red until it is given.
            save.run(
              next === "no"
                ? { [field]: "no", [on]: null }
                : { [field]: "yes", [on]: day || null },
            );
          }}
        />
      </div>
    </SettingsRow>
  );
}
