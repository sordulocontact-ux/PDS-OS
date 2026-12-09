"use client";

import { useEffect, useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { sourceLabel } from "@/components/framing/guide/source-quote";
import { OptionSelect } from "@/components/framing/option-select";
import { CallSource } from "@/components/framing/source-line";
import { useFramingAction } from "@/components/framing/use-framing-action";
import { Button } from "@/components/ui/button";
import { ChipChoice } from "@/components/ui/chip-choice";
import { FormRow } from "@/components/ui/form-row";
import {
  addDeadline,
  removeDeadline,
  updateDeadline,
} from "@/lib/framing/actions/questions";
import { deadlineName } from "@/lib/framing/deadline-when";
import type { FramingKnowledge } from "@/lib/framing/knowledge";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import { cn } from "@/lib/utils";

const fr = { framingIntel };

export type Deadline = FramingKnowledge["deadlines"][number];

/** A deadline as it is being typed (DeadlineEditor `onDraft`). */
export type DeadlineDraft = {
  name: string;
  kind: string;
  date: string | null;
  offsetDays: number | null;
};

const kinds = fr.framingIntel.deadlineKinds as Record<string, string>;

/**
 * One imposed deadline opened in place (VISION-UX rule 24, Sacha
 * 03/12/2026): its name, its type, its date (or its delay from each release,
 * « J-21 »), ferme or souple, then « Retirer » and « Enregistrer »; the
 * words it was heard in stay written under it to compare (rule 2). Échap
 * closes it. `deadline` null: a deadline being added. `onDraft`: what is
 * being typed, as it is typed (the Planche shows the card being created).
 */
export function DeadlineEditor({
  projectId,
  deadline,
  onDone,
  onDraft,
  bare = false,
}: {
  projectId: string;
  deadline: Deadline | null;
  onDone: () => void;
  onDraft?: (draft: DeadlineDraft) => void;
  // In the panel at the right of the Planche: one column, no frame of its own.
  bare?: boolean;
}) {
  const t = fr.framingIntel.guide.deadlines;
  const { pending, run, error } = useFramingAction({ inline: true });
  const [tried, setTried] = useState(false);
  const [kind, setKind] = useState(deadline?.kind ?? "master_final");
  const [name, setName] = useState(
    deadline ? deadlineName(deadline) : kinds.master_final,
  );
  const relative = deadline?.release_offset_days != null;
  const [date, setDate] = useState(deadline?.due_date ?? "");
  const [days, setDays] = useState(
    relative ? String(Math.abs(deadline!.release_offset_days!)) : "",
  );
  const [confidence, setConfidence] = useState<"firm" | "estimated">(
    deadline?.confidence === "estimated" ? "estimated" : "firm",
  );
  const id = deadline?.id ?? "new";
  const label = name.trim();
  const offset = Number(days);
  const missing = {
    label: label ? undefined : t.required.label,
    date: relative || date ? undefined : t.required.date,
    offset:
      !relative || (days && Number.isInteger(offset) && offset <= 365)
        ? undefined
        : t.required.offset,
  };
  const shown = (message: string | undefined) => (tried ? message : undefined);
  useEffect(() => {
    onDraft?.({
      name: label,
      kind,
      date: relative ? null : date || null,
      offsetDays:
        relative && days && Number.isInteger(offset)
          ? deadline!.release_offset_days! > 0
            ? offset
            : -offset
          : null,
    });
    // Reports what is typed; the callback's identity does not matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [label, kind, date, days]);
  const provenance = deadline?.provenance ?? null;

  const save = () => {
    setTried(true);
    if (missing.label || missing.date || missing.offset) return;
    const input = {
      kind: kind as "other",
      // The kind's own name is not a name of its own.
      label: label === kinds[kind] && kind !== "other" ? "" : label,
      dueDate: relative ? null : date,
      // Kept as said: before each release.
      offsetDays: relative
        ? deadline!.release_offset_days! > 0
          ? offset
          : -offset
        : null,
      confidence,
    };
    run(
      () =>
        deadline
          ? updateDeadline(projectId, deadline.id, input)
          : addDeadline(projectId, input),
      onDone,
    );
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        !bare &&
          "rounded-[var(--radius-md)] bg-[var(--control-bg-soft)] px-3 py-3",
      )}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onDone();
        }
        if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
          event.preventDefault();
          save();
        }
      }}
    >
      <div className={cn("grid gap-3", !bare && "sm:grid-cols-2")}>
        <Field
          id={`deadline-${id}-label`}
          name="label"
          label={t.label}
          aria-required
          value={name}
          maxLength={200}
          error={shown(missing.label)}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
        <FormRow label={t.kind} htmlFor={`deadline-${id}-kind`}>
          <OptionSelect
            id={`deadline-${id}-kind`}
            label={t.kind}
            options={fr.framingIntel.deadlineKinds}
            value={kind}
            onChange={(next) => {
              // An untouched name follows the type.
              if (!label || label === kinds[kind])
                setName(next === "other" ? "" : kinds[next]);
              setKind(next);
            }}
            fill
          />
        </FormRow>
        {relative ? (
          <Field
            id={`deadline-${id}-offset`}
            name="offset"
            type="number"
            inputMode="numeric"
            min={0}
            max={365}
            label={t.offsetDays}
            aria-required
            value={days}
            error={shown(missing.offset)}
            onChange={(e) => setDays(e.target.value)}
          />
        ) : (
          <Field
            id={`deadline-${id}-date`}
            name="date"
            type="date"
            label={t.date}
            aria-required
            value={date}
            error={shown(missing.date)}
            onChange={(e) => setDate(e.target.value)}
          />
        )}
        {!relative && (
          <ChipChoice
            name={`deadline-${id}-confidence`}
            legend={t.confidence}
            options={[
              { value: "firm", label: t.confidences.firm },
              { value: "estimated", label: t.confidences.estimated },
            ]}
            value={confidence}
            onChange={(next) => next && setConfidence(next)}
          />
        )}
      </div>
      {provenance && (
        <p className="flex flex-col gap-1 text-caption text-[color:var(--text-tertiary)]">
          <span className="break-words">
            {fr.framingIntel.guide.lineSource(
              sourceLabel(provenance),
              provenance.quote,
            )}
          </span>
          {provenance.kind === "call" && (
            <CallSource projectId={projectId} provenance={provenance} />
          )}
        </p>
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={() =>
            deadline
              ? run(() => removeDeadline(projectId, deadline.id), onDone)
              : onDone()
          }
        >
          {deadline ? t.remove : t.close}
        </Button>
        <Button type="button" size="sm" disabled={pending} onClick={save}>
          {t.save}
        </Button>
      </div>
    </div>
  );
}
