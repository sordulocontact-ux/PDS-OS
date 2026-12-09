"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import {
  dossierAnchor,
  useDossierError,
} from "@/components/distribution/dossier/dossier-try";
import { YesNoLine, YesNoLines } from "@/components/legal/sons/yes-no-line";
import { Button } from "@/components/ui/button";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { updateDistributionParams } from "@/lib/distribution/params-actions";
import type { ParamsData } from "@/lib/distribution/params-view";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { formatDay } from "@/lib/utils/day";

const fr = { distributionJourney };

const t = fr.distributionJourney.params;

type YesNoField = "preorder" | "prelisten";

/**
 * Précommande and Écoute en avant-première, short answers as lines (audit
 * du 04/12/2026: « une réponse courte = une ligne »): « Non » is written at
 * once, « Oui » opens its date under the line, written by « Enregistrer ».
 * The pre-order PDS OS read in the Stratégie is proposed with its date.
 */
export function ParamYesNo({ data }: { data: ParamsData }) {
  return (
    <YesNoLines>
      <YesNoParam data={data} field="preorder" />
      <YesNoParam data={data} field="prelisten" />
    </YesNoLines>
  );
}

function YesNoParam({ data, field }: { data: ParamsData; field: YesNoField }) {
  const on = field === "preorder" ? "preorderOn" : "prelistenOn";
  const saved = data.params[field];
  const proposal = field === "preorder" ? data.preorderProposal : null;
  const [value, setValue] = useState<"yes" | "no" | null>(
    saved === null ? (proposal ? "yes" : null) : saved ? "yes" : "no",
  );
  const [date, setDate] = useState(data.params[on] ?? proposal?.date ?? "");
  const [dateError, setDateError] = useState<string>();
  const error = useDossierError(`param:${field}`);
  const submit = useWriteSubmit(() => setDateError(undefined), t.done[field]);
  const write = (patch: Record<string, unknown>) =>
    submit.run(() =>
      updateDistributionParams(
        { projectId: data.projectId, releaseId: data.releaseId, patch },
        t.done[field],
      ),
    );
  const saveDate = () => {
    if (!date) return setDateError(t.errors.date);
    if (data.releaseDate && date >= data.releaseDate)
      return setDateError(
        field === "preorder"
          ? t.errors.preorderLate(data.releaseDay ?? "")
          : t.errors.prelistenLate(data.releaseDay ?? ""),
      );
    write({ [field]: "yes", [on]: date });
  };
  const unchanged = saved === true && data.params[on] === date;
  return (
    <div id={dossierAnchor(`param:${field}`)}>
      <YesNoLine
        id={`dossier-${field}`}
        label={`${t.labels[field]}${data.canEdit ? " *" : ""}`}
        value={value}
        editable={data.canEdit}
        error={error ?? undefined}
        summary={
          saved && data.params[on] ? t.yesOn(formatDay(data.params[on])) : null
        }
        onChange={(next) => {
          setValue(next);
          if (next === "no") write({ [field]: "no", [on]: null });
        }}
      >
        <div className="flex flex-wrap items-end gap-2">
          <Field
            name={on}
            type="date"
            label={field === "preorder" ? t.preorderOn : t.prelistenOn}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            max={data.releaseDate ?? undefined}
            hint={data.releaseDay ? t.beforeRelease(data.releaseDay) : undefined}
            error={dateError}
            required
          />
          {!unchanged && (
            <Button size="sm" disabled={submit.pending} onClick={saveDate}>
              {t.save}
            </Button>
          )}
        </div>
        <FormMessage kind="error">{submit.error}</FormMessage>
      </YesNoLine>
    </div>
  );
}
