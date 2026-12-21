"use client";

import type { ReactNode } from "react";

import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { RequiredMark } from "@/components/ui/required-mark";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import type { FieldState as State } from "@/lib/legal/formalities/field-states";
import { cn } from "@/lib/utils";

const fr = { legalDocuments };

const t = fr.legalDocuments.bulletin;

/** One value of the SACEM bulletin as a form field (proto « Épurée v3 »,
 * Sacha 21/12/2026, after Booking.com and Teachable on Mobbin): its label
 * above the field, nothing else at rest. A value PDS OS took from a source
 * says only where from, with « Confirmer » beside it; a missing value says
 * nothing before « Générer » is tried, then its field says why in red. No
 * state pill, no explanation under the field. A line no field answers (a
 * split awaited, five creators at most) keeps its words, in the warning
 * tone. The bulletin saves as a whole: the field is never saved on its own. */
export function BulletinRow({
  label,
  info,
  required,
  control,
  value,
  state,
  reason,
  invalid,
  onConfirm,
  side,
  below,
}: {
  label?: string;
  // What the label means, behind an ⓘ (the DEP and DR): never a sentence
  // under the field.
  info?: string;
  required?: boolean;
  control?: ReactNode;
  value?: ReactNode;
  state?: Exclude<State, "optional"> | "confirmed" | null;
  reason?: string;
  // Still to confirm once « Générer » was tried: the source line in red.
  invalid?: boolean;
  onConfirm?: () => void;
  // Another action of the row (« Ouvrir l'autorisation »…).
  side?: ReactNode;
  below?: ReactNode;
}) {
  // Where a value PDS OS proposed comes from: said only while it waits for
  // a person.
  const source = state === "proposed" ? reason : undefined;
  // A line without a field: what it waits for, in the warning tone.
  const pending = !control && state === "missing";
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {label && (
        <span
          className={cn(
            "font-medium",
            pending ? "text-[color:var(--tone-warning-fg)]" : "text-foreground",
          )}
        >
          {label}
          {required && <RequiredMark />}
          {info && (
            <span className="ml-1 inline-flex align-middle">
              <FactSourceHint label={info} />
            </span>
          )}
        </span>
      )}
      {control}
      {!control && value !== undefined && (
        <span className="[overflow-wrap:anywhere] break-words text-[color:var(--text-secondary)]">
          {value}
        </span>
      )}
      {(source || onConfirm || side) && (
        <div
          className={cn(
            "flex flex-wrap items-center gap-x-2 gap-y-1 text-caption",
            invalid ? "text-error" : "text-muted-foreground",
          )}
        >
          {source && <span>{source}</span>}
          {onConfirm && (
            <button
              type="button"
              // Where « Générer » leads when only confirmations are left.
              data-to-confirm
              onClick={onConfirm}
              className="font-medium text-foreground underline underline-offset-4 hover:no-underline"
            >
              {t.confirm}
            </button>
          )}
          {side}
        </div>
      )}
      {below}
    </div>
  );
}
