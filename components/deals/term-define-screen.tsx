"use client";

import { useEffect, useId, useRef } from "react";

import { PersonPickerField } from "@/components/network/person-picker-field";
import { AnswerTiles } from "@/components/ui/answer-tiles";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { FlowField, FlowStep } from "@/lib/deals/term-flow";
import type { FlowDraft } from "@/lib/deals/term-flow-value";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { listNetworkPeople } from "@/lib/network/people-actions";

const t = dealNegotiation.define;

/** The field a choice asks for, under the tiles or alone: its label above
 * when it has one, its unit at its end. */
function FlowFieldInput({
  field,
  title,
  value,
  invalid,
  errorId,
  onChange,
}: {
  field: FlowField;
  title: string;
  value: string;
  invalid: boolean;
  errorId: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  // A field that shows after a choice (« Autre répartition ») is typed in.
  useEffect(() => input.current?.focus({ preventScroll: true }), []);
  const shared = {
    ref: input,
    id,
    value,
    "aria-label": field.label ?? title,
    "aria-invalid": invalid || undefined,
    "aria-describedby": invalid ? errorId : undefined,
    "data-autofocus": "",
    placeholder: field.placeholder ?? undefined,
  };
  return (
    <div className="flex flex-col gap-1.5">
      {field.label && (
        <label htmlFor={id} className="text-body-sm font-semibold">
          {field.label}
        </label>
      )}
      {field.long ? (
        <Textarea
          {...shared}
          rows={3}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <div className="relative max-w-56">
          <Input
            {...shared}
            inputMode={field.suffix ? "decimal" : undefined}
            autoComplete="off"
            className={field.suffix ? "h-10 pr-12" : "h-10"}
            onChange={(e) => onChange(e.target.value)}
          />
          {field.suffix && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-body-sm text-muted-foreground"
            >
              {field.suffix}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * One question of the step-by-step definition (proto
 * docs/protos/negociation-deal.html, v3): the term's name large, the dots of
 * its screens when it has several (the artist's rights), the usual answers
 * as tiles (a share under the objective says so on its tile), the field the
 * choice asks for, what is missing in red in a place kept for it.
 */
export function TermDefineScreen({
  title,
  step,
  index,
  count,
  draft,
  error,
  onDraft,
}: {
  title: string;
  step: FlowStep;
  index: number;
  count: number;
  draft: FlowDraft;
  error: string | null;
  onDraft: (patch: Partial<FlowDraft>) => void;
}) {
  const errorId = useId();
  const root = useRef<HTMLDivElement>(null);
  // Each screen takes the focus: its first tile, else its field.
  useEffect(() => {
    root.current
      ?.querySelector<HTMLElement>("[data-answer-tile], [data-autofocus]")
      ?.focus({ preventScroll: true });
  }, []);
  const field = step.field(draft.pick);
  const rights = dealTerms.rights;
  return (
    <div ref={root} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1" aria-live="polite">
        <h2 className="text-display-sm text-balance">{title}</h2>
        {step.caption && (
          <p className="text-body-md text-[color:var(--text-tertiary)]">
            {step.caption}
          </p>
        )}
        {count > 1 && (
          <span
            role="img"
            aria-label={t.step(index + 1, count)}
            className="mt-1 inline-flex gap-1"
          >
            {Array.from({ length: count }, (_, k) => (
              <i
                key={k}
                className={`size-1.5 rounded-full ${k <= index ? "bg-[var(--text-primary)]" : "bg-[var(--border-default)]"}`}
              />
            ))}
          </span>
        )}
      </div>
      {step.choices.length > 0 && (
        <AnswerTiles
          label={step.caption ?? title}
          columns={1}
          dense
          tiles={step.choices.map((c) => ({
            key: c.key,
            label: c.label,
            sub: c.sub,
            warn: c.warn,
            pressed: draft.pick === c.key,
            onSelect: () =>
              onDraft({
                pick: c.key,
                ...(c.key === step.contactOn ? {} : { contact: null }),
              }),
          }))}
        />
      )}
      {step.contactOn !== null && draft.pick === step.contactOn && (
        <PersonPickerField
          refName="publisherId"
          nameName="publisherName"
          legend={rights.contact}
          load={listNetworkPeople}
          defaultRef={draft.contact?.id ?? null}
          defaultName={draft.contact?.name ?? null}
          createRoles={["publisher"]}
          createKind="organization"
          refOfContact={(contactId) => contactId}
          allowNameOnly={false}
          required
          onPick={(option) =>
            onDraft({
              contact: option ? { id: option.id, name: option.label } : null,
            })
          }
        />
      )}
      {field && (
        <FlowFieldInput
          key={`${index}-${draft.pick}`}
          field={field}
          title={title}
          value={draft.field}
          invalid={Boolean(error)}
          errorId={errorId}
          onChange={(value) => onDraft({ field: value })}
        />
      )}
      {/* The message's place is kept: nothing moves when it shows. */}
      <p
        id={errorId}
        role="alert"
        className="min-h-5 text-body-sm font-semibold text-[color:var(--error)]"
      >
        {error}
      </p>
    </div>
  );
}
