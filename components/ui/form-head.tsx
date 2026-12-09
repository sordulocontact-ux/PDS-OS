"use client";

import { FieldError } from "@/components/auth/form-message";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// Large and quiet as the sheet's title: no box, a line under it while typed,
// red when missing (the spend's head, SpendFormHead, Sacha 30/11/2026).
export const formHeadInputClass =
  "h-auto rounded-none border-0 border-b border-transparent bg-transparent px-0 py-0.5 shadow-none focus-visible:border-[color:var(--border-strong)] focus-visible:ring-0 aria-invalid:border-error aria-invalid:ring-0 dark:bg-transparent";

/**
 * The name of the record a modal creates or changes, at its head, large, as
 * its sheet shows it (Sacha 30/11/2026, docs/DESIGN.md « Créer ou modifier a
 * la forme de la fiche »): a contact, a deal, a call, a title… The label is
 * read by screen readers only, the placeholder says it on screen. Its facts
 * follow in rows (FormDialog, FieldFrame).
 */
export function FormHeadTitle({
  name,
  label,
  error,
  className,
  ...inputProps
}: Omit<React.ComponentProps<typeof Input>, "name"> & {
  name: string;
  label: string;
  error?: string | null;
}) {
  const id = inputProps.id ?? name;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Input
        key={String(inputProps.defaultValue ?? "")}
        id={id}
        name={name}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        placeholder={inputProps.placeholder ?? label}
        className={cn(
          formHeadInputClass,
          "text-[length:var(--type-display-sm)] leading-[var(--type-display-sm-lh)] font-medium placeholder:font-normal md:text-[length:var(--type-display-sm)]",
          className,
        )}
        {...inputProps}
      />
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

/**
 * The amount of the record, under its name, larger still, its unit beside
 * it (« € », « € TTC ») and, under it, its error or a calculation (« Soit
 * 8 400 € HT »): the head of a spend, an income, an equipment line or a
 * quote (Sacha 30/11/2026).
 */
export function FormHeadAmount({
  id,
  label,
  unit,
  error,
  hint,
  className,
  ...inputProps
}: Omit<React.ComponentProps<typeof Input>, "id"> & {
  id: string;
  label: string;
  unit: string;
  error?: string | null;
  hint?: string | null;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline gap-2">
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <Input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          aria-invalid={error ? true : undefined}
          aria-describedby={
            error ? `${id}-error` : hint ? `${id}-hint` : undefined
          }
          className={cn(
            formHeadInputClass,
            "field-sizing-content w-auto min-w-[1ch] text-[length:var(--type-display-lg)] leading-[var(--type-display-lg-lh)] tabular-nums md:text-[length:var(--type-display-lg)]",
            className,
          )}
          {...inputProps}
        />
        <span className="text-[length:var(--type-display-sm)] text-[color:var(--text-secondary)]">
          {unit}
        </span>
      </div>
      {error ? (
        <FieldError id={`${id}-error`}>{error}</FieldError>
      ) : (
        hint && (
          <p
            id={`${id}-hint`}
            className="text-caption text-[color:var(--text-secondary)]"
          >
            {hint}
          </p>
        )
      )}
    </div>
  );
}
