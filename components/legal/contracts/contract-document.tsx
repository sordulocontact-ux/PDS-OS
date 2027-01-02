"use client";

import { Fragment } from "react";

import { ContractSlot } from "@/components/legal/contracts/contract-slot";
import {
  contractParagraphs,
  MissingValues,
} from "@/components/legal/contracts/contract-text";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { isBlocking } from "@/lib/legal/contracts/completeness";
import { isContractField } from "@/lib/legal/contracts/fields";
import type { ValueFix } from "@/lib/legal/contracts/fix";
import type { AgreementField } from "@/lib/legal/contracts/mapping";
import { cn } from "@/lib/utils";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { legalContracts, legalDemarches };

// The text's box: read in the card, its height kept (proto validé le
// 17/12/2026), ruled from what is around it.
const TEXT =
  "flex max-h-96 flex-col gap-3 overflow-y-auto border-[color:var(--border-hairline)] px-4 py-4 text-body-md leading-relaxed not-first:border-t";

// Under the text: the gestures of whoever writes, validates or signs.
// `flushFooter`: the footer brings its own padding (an e-mail at the
// card's edge, `MailCard bare`).
const foot = (flush: boolean) =>
  cn(
    "flex flex-col gap-3 border-t border-[color:var(--border-hairline)]",
    !flush && "p-4",
  );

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
 * The fee is changed from the Contrat card's « ⋯ » (Sacha, 17/12/2026). The
 * text reads in a box of its own height, scrolled (`TEXT`), the card kept
 * short. `footer`: whoever validates or signs decides under it.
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
  flushFooter = false,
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
  flushFooter?: boolean;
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
        flushFooter={flushFooter}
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
  const paragraphs = contractParagraphs(body ?? "");
  const blocking = fields.filter((f) => isBlocking(f.status));
  const feeField = fields.find((f) => f.id === "remuneration");
  return (
    <div className="flex min-w-0 flex-col">
      <MissingValues
        fields={blocking}
        sourceOf={(f) => sourceOf(f, personName)}
        fix={fix}
      />
      {paragraphs.length > 0 && (
        <div className={TEXT}>
          {paragraphs.map((p, i) => (
            <p key={i} className={p.heading ? "font-semibold" : undefined}>
              {pattern
                ? p.text.split(pattern).map((part, j) => mark(part, j))
                : p.text}
            </p>
          ))}
        </div>
      )}
      {!body && feeField && (
        <p className="px-4 py-4 text-body-md">
          {t.fee} ·{" "}
          <span className="font-semibold">
            {feeField.value || fr.legalContracts.checklist.status.missing}
          </span>
        </p>
      )}
      {footer && <div className={foot(flushFooter)}>{footer}</div>}
    </div>
  );
}

const PLACEHOLDER = /\{\{\s*([a-z0-9_.]+)\s*\}\}/g;

// Written at its place: a deal's term, or a field the app does not know.
const isWritten = (id: string) =>
  id.startsWith("deal.") || !isContractField(id);

/** The contract before its generation, read in its template's words. */
function TemplateText({
  template,
  fields,
  personName,
  fix,
  fee,
  write,
  footer,
  flushFooter = false,
}: {
  template: string;
  fields: AgreementField[];
  personName: string;
  fix?: (field: AgreementField) => ValueFix;
  fee?: { value: string; onSave: (value: string) => Promise<WriteResult> };
  write?: (fieldId: string, value: string) => Promise<WriteResult>;
  footer?: React.ReactNode;
  flushFooter?: boolean;
}) {
  const byId = new Map(fields.map((f) => [f.id, f]));
  const paragraphs = contractParagraphs(template);
  // Only what the template asks and nothing writes in place.
  const used = new Set([...template.matchAll(PLACEHOLDER)].map((m) => m[1]!));
  const blocking = fields.filter(
    (f) =>
      used.has(f.id) &&
      !f.value &&
      isBlocking(f.status) &&
      !isWritten(f.id) &&
      f.id !== "remuneration",
  );
  const value = (id: string, key: number) => {
    const field = byId.get(id);
    if (!field) return null;
    const hint = sourceOf(field, personName);
    const onWrite = isWritten(id)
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
    <div className="flex min-w-0 flex-col">
      <MissingValues
        fields={blocking}
        sourceOf={(f) => sourceOf(f, personName)}
        fix={fix}
      />
      <div className={TEXT}>
        {/* A div, not a p: a slot opens a form in place. */}
        {paragraphs.map((p, i) => (
          <div key={i} className={p.heading ? "font-semibold" : undefined}>
            {p.text
              .split(PLACEHOLDER)
              .map((part, j) => (j % 2 === 1 ? value(part, j) : part))}
          </div>
        ))}
      </div>
      {footer && <div className={foot(flushFooter)}>{footer}</div>}
    </div>
  );
}
