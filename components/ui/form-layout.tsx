"use client";

import { createContext, useContext } from "react";

import { FieldError } from "@/components/auth/form-message";
import { FormRow } from "@/components/ui/form-row";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** The label of a field in a modal, above it (Sacha 01/12/2026: the label
 * above in every modal, as the objective of negotiation v5): 14 px in the
 * secondary grey, under what is typed. A page keeps its own label. */
export const fieldLabelClass =
  "text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] font-normal text-[color:var(--text-secondary)]";

/**
 * Where a form's fields are (Sacha 30/11/2026, « que la création soit
 * presque le même design que l'ouverture »): `rows` in a modal, `stack` on a
 * page. In a modal (`FormDialog` sets `rows`), every field has its label
 * above in grey on the whole width (`FormRow`, Sacha 01/12/2026, in place of
 * the label on the left of 30/11), a yes / no is in segments, a file is a
 * line « Pas encore · Joindre », a `FormSection` has no card nor visible
 * title (docs/DESIGN.md § 4). Every labelled field (`Field`,
 * `TextareaField`, `OptionSelect`, `CheckboxField`, `ChipChoice`,
 * `PersonPickerField`…) follows it through `FieldFrame`, so a modal is
 * changed once, here.
 */
export type FormLayout = "stack" | "rows";

const FormLayoutContext = createContext<FormLayout>("stack");

export function FormLayoutProvider({
  layout,
  children,
}: {
  layout: FormLayout;
  children: React.ReactNode;
}) {
  return <FormLayoutContext value={layout}>{children}</FormLayoutContext>;
}

export function useFormLayout(): FormLayout {
  return useContext(FormLayoutContext);
}

/** Under a row, a line laid in its control's column: gestures that follow a
 * field (« Ajouter au Réseau »). No indent since the label is above its
 * control (Sacha 01/12/2026). */
export const rowControlIndentClass = "";

/**
 * The frame of one labelled field: its label, the control, then its error
 * (red) or its hint, the label above: in a modal (`rows`) in grey
 * (`FormRow`), on a page as every label of a page. A
 * `hideLabel` field (a row or a title already says it) keeps its label for
 * screen readers only and takes the whole width.
 */
export function FieldFrame({
  label,
  htmlFor,
  required = false,
  hideLabel = false,
  hint,
  hintId,
  error,
  errorId,
  className,
  children,
}: {
  label: React.ReactNode;
  htmlFor?: string;
  required?: boolean;
  hideLabel?: boolean;
  hint?: React.ReactNode;
  hintId?: string;
  error?: string | null;
  errorId?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const layout = useFormLayout();
  if (layout === "rows" && !hideLabel && typeof label === "string") {
    return (
      <FormRow
        label={label}
        htmlFor={htmlFor}
        required={required}
        hint={hint}
        hintId={hintId}
        error={error}
        errorId={errorId}
        className={className}
      >
        {children}
      </FormRow>
    );
  }
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Label
        htmlFor={htmlFor}
        required={required}
        className={hideLabel ? "sr-only" : undefined}
      >
        {label}
      </Label>
      {children}
      {error ? (
        <FieldError id={errorId ?? `${htmlFor ?? "field"}-error`}>
          {error}
        </FieldError>
      ) : hint ? (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
