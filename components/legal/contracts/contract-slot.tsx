"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState, useTransition } from "react";

import { NameTitleButton } from "@/components/projects/releases/name-title-button";
import { Button } from "@/components/ui/button";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { ViewLink } from "@/components/ui/view-link";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { ValueFix } from "@/lib/legal/contracts/fix";
import type { AgreementField } from "@/lib/legal/contracts/mapping";
import type { WriteResult } from "@/lib/utils/write-result";

const fr = { legalDemarches };

/**
 * A value the contract still lacks, at its place in the text (audit du
 * Juridique du 04/12/2026, lot 3, PRINCIPES 3: an empty and expected value
 * is a dashed slot that says what to put there). One the project's team
 * writes (`onWrite`: a deal's term, the fee) opens a field in place;
 * one the person gives in their fiche says where it is fixed (`fix`), its
 * origin behind the ⓘ (`hint`). Never « … manque » without a gesture.
 */
export function ContractSlot({
  field,
  hint,
  fix,
  initial = "",
  onWrite,
}: {
  field: AgreementField;
  hint: string | null;
  fix?: ValueFix;
  initial?: string;
  onWrite?: (value: string) => Promise<WriteResult>;
}) {
  const t = fr.legalDemarches.cards;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(initial);
  const [pending, start] = useTransition();
  const frame =
    "mx-0.5 inline-flex items-center gap-1 rounded-sm border border-dashed border-[color:var(--border-default)] px-1.5 align-baseline text-body-sm text-[color:var(--text-secondary)]";
  if (open && onWrite)
    return (
      <form
        className="my-1 flex flex-wrap items-center gap-2 align-middle"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const result = await onWrite(draft);
            if (!result.ok) return void toast.error(result.error);
            if (result.done) toast.success(result.done);
            setOpen(false);
          });
        }}
      >
        <Input
          autoFocus
          aria-label={field.label}
          placeholder={field.label}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          className="h-8 w-64 max-w-full"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => setOpen(false)}
        >
          {t.cancel}
        </Button>
        <Button type="submit" size="sm" disabled={pending} aria-busy={pending}>
          {t.save}
        </Button>
      </form>
    );
  // Written already (a deal's term): its value, highlighted as the others,
  // corrected by a click until the contract is generated.
  if (onWrite && field.value)
    return (
      <span className="inline rounded-sm border-b border-dashed border-[color:var(--selection)] bg-[var(--selection-bg)] px-0.5 font-medium">
        <button
          type="button"
          onClick={() => {
            setDraft(initial || (field.value ?? ""));
            setOpen(true);
          }}
          aria-label={t.slotChange(field.label)}
          className="cursor-text rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)]"
        >
          {field.value}
        </button>
        {hint && (
          <span className="ml-0.5 inline-flex align-middle">
            <FactSourceHint label={hint} />
          </span>
        )}
      </span>
    );
  if (onWrite)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.slotWrite(field.label)}
        className={`${frame} cursor-pointer font-medium [transition:var(--transition-control)] hover:border-[color:var(--border-hover)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)]`}
      >
        <IconPlus aria-hidden className="size-3" />
        {field.label}
      </button>
    );
  return (
    <span className={frame}>
      {field.label}
      {hint && <FactSourceHint label={hint} />}
      {field.nameTitle && (
        <NameTitleButton {...field.nameTitle} named={false} />
      )}
      {fix && (
        <ViewLink
          href={fix.href}
          className="font-medium text-foreground underline underline-offset-4"
        >
          {fix.label}
        </ViewLink>
      )}
    </span>
  );
}
