"use client";

import { IconCheck } from "nucleo-sharp-essential";
import { useState } from "react";

import { IconBan } from "@/components/icons";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import type { CheckLine } from "@/components/distribution/dossier/checks-block";
import {
  dossierAnchor,
  useDossierError,
} from "@/components/distribution/dossier/dossier-try";
import { useDistributionRelease } from "@/components/distribution/frame/release-scope";
import { Button } from "@/components/ui/button";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { RowActions } from "@/components/ui/row-actions";
import { StatusDot } from "@/components/ui/status-dot";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { CheckResult } from "@/lib/distribution/checks";
import { recordDistributionCheck } from "@/lib/distribution/validation-actions";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { cn } from "@/lib/utils";

const fr = { distribution, distributionJourney };

const t = fr.distributionJourney.checks;
const c = fr.distribution.checks;

const TONE = {
  compliant: "success",
  non_compliant: "danger",
  not_applicable: "neutral",
} as const;

/**
 * One of the six checks at the foot of the section it checks (audit du
 * 04/12/2026, intention « Dans le document »): at rest a line that says its
 * state (À vérifier, Conforme, Non conforme with its reason); what it
 * checks, PDS OS's reading and who recorded it behind ⓘ. A click opens it:
 * Conforme, Non conforme (what does not match, required), Non applicable in
 * « ⋯ ». Each verdict is a person's, recorded apart with its author and day
 * (record_distribution_check); the reading of PDS OS is never one.
 */
export function CheckLineRow({
  projectId,
  check,
  editable,
  coverFromTitle,
}: {
  projectId: string;
  check: CheckLine;
  editable: boolean;
  coverFromTitle: boolean;
}) {
  const releaseId = useDistributionRelease();
  const error = useDossierError(`check:${check.key}`);
  const [open, setOpen] = useState(false);
  const [noting, setNoting] = useState(false);
  const [note, setNote] = useState("");
  const [missing, setMissing] = useState(false);
  const submit = useWriteSubmit(() => {
    setOpen(false);
    setNoting(false);
    setNote("");
  }, t.recorded);
  const record = (result: CheckResult, text = "") =>
    submit.run(() =>
      recordDistributionCheck({
        projectId,
        releaseId,
        key: check.key,
        result,
        note: text,
      }),
    );
  const item = c.items[check.key];
  const done = check.result !== "unchecked";
  const hint = [
    check.key === "visual" && coverFromTitle ? c.visualTitleWhat : item.what,
    `${c.computedLabel} : ${c.computedStatus[check.computed.status]} · ${check.computed.text}`,
    check.by ?? t.nobody,
  ].join(" — ");
  const label = (
    <span className="flex min-w-0 items-center gap-1.5 text-body-sm">
      <IconCheck aria-hidden className="size-3.5 shrink-0" />
      {fr.distributionJourney.doc.check(item.label)}
    </span>
  );
  const state = done ? (
    <span className="flex min-w-0 flex-col items-end gap-0.5 text-right">
      <StatusDot
        tone={TONE[check.result as keyof typeof TONE]}
        label={c.results[check.result]}
        showLabel
      />
      {check.result === "non_compliant" && check.note && (
        <span className="text-caption text-[color:var(--text-secondary)]">
          « {check.note} »
        </span>
      )}
    </span>
  ) : (
    <StatusDot
      tone={editable ? "action" : "neutral"}
      label={t.toCheck}
      showLabel
    />
  );
  const frame = cn(
    "flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-dashed border-[color:var(--border-hairline)] px-1 py-2.5 text-left",
    error && "shadow-[inset_3px_0_0_var(--error)] pl-3",
  );

  if (editable && open)
    return (
      <div
        id={dossierAnchor(`check:${check.key}`)}
        className={cn(frame, "bg-[color:var(--surface-soft)] px-3")}
      >
        <span className="flex items-center gap-1">
          {label}
          <FactSourceHint label={hint} />
        </span>
        {noting ? (
          <div className="flex w-full flex-col gap-2">
            <TextareaField
              name={`check-${check.key}`}
              label={t.note}
              required
              rows={2}
              maxLength={1000}
              placeholder={t.notePlaceholder}
              value={note}
              autoFocus
              onChange={(e) => setNote(e.target.value)}
              error={missing ? t.noteRequired : undefined}
            />
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setNoting(false)}
              >
                {t.cancel}
              </Button>
              <Button
                size="sm"
                disabled={submit.pending}
                onClick={() => {
                  const lacking = !note.trim();
                  setMissing(lacking);
                  if (!lacking) record("non_compliant", note.trim());
                }}
              >
                {t.save}
              </Button>
            </div>
          </div>
        ) : (
          <span className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              disabled={submit.pending}
              onClick={() => record("compliant")}
            >
              {c.results.compliant}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={submit.pending}
              onClick={() => setNoting(true)}
            >
              {c.results.non_compliant}
            </Button>
            <RowActions
              label={t.more}
              actions={[
                {
                  key: "not_applicable",
                  label: c.results.not_applicable,
                  icon: IconBan,
                  onSelect: () => record("not_applicable"),
                },
              ]}
            />
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
              {t.cancel}
            </Button>
          </span>
        )}
        <FormMessage kind="error">{submit.error}</FormMessage>
      </div>
    );

  return (
    <div id={dossierAnchor(`check:${check.key}`)} className={frame}>
      <span className="flex items-center gap-1">
        {label}
        <FactSourceHint label={hint} />
      </span>
      <span className="flex flex-wrap items-center gap-3">
        {state}
        {editable && (
          <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
            {done ? t.change : t.check}
          </Button>
        )}
      </span>
      {error && (
        <span className="w-full text-body-sm font-semibold text-error">
          {error}
        </span>
      )}
    </div>
  );
}
