"use client";

import { Fragment, useState, useTransition } from "react";

import { ContractSlot } from "@/components/legal/contracts/contract-slot";
import { Button } from "@/components/ui/button";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { ViewLink } from "@/components/ui/view-link";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { isBlocking } from "@/lib/legal/contracts/completeness";
import type { ValueFix } from "@/lib/legal/contracts/fix";
import type { AgreementField } from "@/lib/legal/contracts/mapping";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { legalContracts, legalDemarches };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A value's origin, in words (its ⓘ). */
function sourceOf(field: AgreementField, personName: string): string | null {
  const c = fr.legalContracts.checklist;
  if (field.status === "filled")
    return (field.source && fr.legalContracts.sources[field.source]) || null;
  const who =
    field.provider === "person"
      ? c.provider.person(personName)
      : c.provider[field.provider];
  return [c.statusHint[field.status], who].filter(Boolean).join(" · ") || null;
}

/** The fee, changed where it is read (before generation). */
export function FeeEdit({
  value,
  onSave,
}: {
  value: string;
  onSave: (value: string) => Promise<WriteResult>;
}) {
  const t = fr.legalDemarches.cards;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [pending, start] = useTransition();
  if (!open)
    return (
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => setOpen(true)}
      >
        {t.feeChange}
      </Button>
    );
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const result = await onSave(draft);
          if (!result.ok) return void toast.error(result.error);
          toast.success(fr.legalContracts.checklist.feeSaved);
          setOpen(false);
        });
      }}
    >
      <label className="flex flex-col gap-1.5 text-body-sm">
        {t.fee}
        <Input
          autoFocus
          inputMode="decimal"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="w-40"
        />
      </label>
      <Button type="submit" size="sm" disabled={pending} aria-busy={pending}>
        {t.save}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={pending}
        onClick={() => setOpen(false)}
      >
        {t.cancel}
      </Button>
    </form>
  );
}

/**
 * A person's contract read as a document (audit du Juridique du 04/12/2026,
 * PRINCIPES 4: « un document à valider = un document »): its text, each value
 * it carries highlighted in its sentence with its source behind an ⓘ — never
 * seven rows « libellé | valeur ». What still blocks follows the text, each
 * with the gesture that fixes it where it lives (`fix`). Before generation
 * (`body` null), its template's text (`template`): each value known in its
 * sentence, each one missing a dashed slot at its place — a deal's term
 * written there (`write`), the fee too (`fee`), the person's details with
 * where they are fixed (lot 3: never « Durée manque » without a gesture).
 * `footer`: whoever validates or signs decides under it.
 */
export function ContractDocument({
  body,
  template = null,
  fields,
  personName,
  fix,
  fee,
  write,
  footer,
}: {
  body: string | null;
  // Before generation: the template's text, {{…}} kept.
  template?: string | null;
  fields: AgreementField[];
  personName: string;
  fix?: (field: AgreementField) => ValueFix;
  fee?: { value: string; onSave: (value: string) => Promise<WriteResult> };
  // Writes a deal's term in the contract (saveAgreementValue).
  write?: (fieldId: string, value: string) => Promise<WriteResult>;
  footer?: React.ReactNode;
}) {
  if (!body && template)
    return (
      <TemplateText
        template={template}
        fields={fields}
        personName={personName}
        fix={fix}
        fee={fee}
        write={write}
        footer={footer}
      />
    );
  const t = fr.legalDemarches.cards;
  const shown = fields.filter((f) => f.value && f.value.trim().length > 1);
  const byValue = new Map(shown.map((f) => [f.value!.trim(), f]));
  const pattern =
    shown.length > 0
      ? new RegExp(
          `(${[...byValue.keys()]
            .sort((a, b) => b.length - a.length)
            .map(escape)
            .join("|")})`,
          "g",
        )
      : null;
  const mark = (text: string, key: number) => {
    const field = byValue.get(text);
    if (!field) return <Fragment key={key}>{text}</Fragment>;
    const source = sourceOf(field, personName);
    return (
      <span
        key={key}
        className="inline rounded-sm border-b border-dashed border-[color:var(--selection)] bg-[var(--selection-bg)] px-0.5 font-medium"
      >
        {text}
        {source && (
          <span className="ml-0.5 inline-flex align-middle">
            <FactSourceHint label={`${field.label} · ${source}`} />
          </span>
        )}
      </span>
    );
  };
  const paragraphs = (body ?? "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const blocking = fields.filter((f) => isBlocking(f.status));
  const feeField = fields.find((f) => f.id === "remuneration");
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {paragraphs.length > 0 && (
        <div className="flex flex-col gap-3 px-4 py-4 text-body-md leading-relaxed">
          {paragraphs.map((p, i) => (
            <p key={i}>
              {pattern ? p.split(pattern).map((part, j) => mark(part, j)) : p}
            </p>
          ))}
        </div>
      )}
      {!body && feeField && (
        <p className="px-4 pt-4 text-body-md">
          {t.fee} ·{" "}
          <span className="font-semibold">
            {feeField.value || fr.legalContracts.checklist.status.missing}
          </span>
        </p>
      )}
      {(blocking.length > 0 || fee) && (
        <div className="flex flex-col gap-2 px-4 pb-4">
          {blocking.map((field) => {
            const target = fix?.(field);
            return (
              <p
                key={field.id}
                className="flex flex-wrap items-center gap-x-2 text-body-sm text-[color:var(--text-secondary)]"
              >
                <span>
                  {t.missingValue(field.label, sourceOf(field, personName))}
                </span>
                {target && (
                  <ViewLink
                    href={target.href}
                    className="font-medium text-foreground underline underline-offset-4"
                  >
                    {target.label}
                  </ViewLink>
                )}
              </p>
            );
          })}
          {fee && <FeeEdit value={fee.value} onSave={fee.onSave} />}
        </div>
      )}
      {footer && <div className="flex flex-col gap-3 px-4 pb-4">{footer}</div>}
    </div>
  );
}

const PLACEHOLDER = /\{\{\s*([a-z0-9_.]+)\s*\}\}/g;

/** The contract before its generation, read in its template's words. */
function TemplateText({
  template,
  fields,
  personName,
  fix,
  fee,
  write,
  footer,
}: {
  template: string;
  fields: AgreementField[];
  personName: string;
  fix?: (field: AgreementField) => ValueFix;
  fee?: { value: string; onSave: (value: string) => Promise<WriteResult> };
  write?: (fieldId: string, value: string) => Promise<WriteResult>;
  footer?: React.ReactNode;
}) {
  const byId = new Map(fields.map((f) => [f.id, f]));
  const paragraphs = template
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const value = (id: string, key: number) => {
    const field = byId.get(id);
    if (!field) return null;
    const hint = sourceOf(field, personName);
    const onWrite = id.startsWith("deal.")
      ? write && ((v: string) => write(id, v))
      : id === "remuneration"
        ? fee?.onSave
        : undefined;
    if (field.value && !onWrite)
      return (
        <span
          key={key}
          className="inline rounded-sm border-b border-dashed border-[color:var(--selection)] bg-[var(--selection-bg)] px-0.5 font-medium"
        >
          {field.value}
          {hint && (
            <span className="ml-0.5 inline-flex align-middle">
              <FactSourceHint label={`${field.label} · ${hint}`} />
            </span>
          )}
        </span>
      );
    return (
      <ContractSlot
        key={key}
        field={field}
        hint={hint ? `${field.label} · ${hint}` : null}
        fix={field.value ? undefined : (fix?.(field) ?? undefined)}
        initial={id === "remuneration" ? (fee?.value ?? "") : ""}
        onWrite={onWrite}
      />
    );
  };
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-3 px-4 py-4 text-body-md leading-relaxed">
        {/* A div, not a p: a slot opens a form in place. */}
        {paragraphs.map((p, i) => (
          <div key={i}>
            {p
              .split(PLACEHOLDER)
              .map((part, j) => (j % 2 === 1 ? value(part, j) : part))}
          </div>
        ))}
      </div>
      {footer && <div className="flex flex-col gap-3 px-4 pb-4">{footer}</div>}
    </div>
  );
}
