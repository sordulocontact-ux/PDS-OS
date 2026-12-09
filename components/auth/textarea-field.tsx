"use client";

import { isRequired } from "@/components/auth/field";
import { FieldFrame } from "@/components/ui/form-layout";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

// Multi-line sibling of Field: label above, textarea, hint or error below.
// `addon`: a control laid in the textarea's bottom row (the microphone).
// The « * » follows `required` or `aria-required`, as in Field.
// `hideLabel`: the label is only read aloud, a section title already says
// it on screen (the contact's « Notes »).
export function TextareaField({
  name,
  label,
  error,
  hint,
  addon,
  hideLabel = false,
  className,
  ...textareaProps
}: React.ComponentProps<"textarea"> & {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  addon?: React.ReactNode;
  hideLabel?: boolean;
}) {
  const id = textareaProps.id ?? name;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <FieldFrame
      label={label}
      htmlFor={id}
      required={isRequired(textareaProps)}
      hideLabel={hideLabel}
      hint={hint}
      hintId={`${id}-hint`}
      error={error}
      errorId={`${id}-error`}
    >
      <div className="relative">
        <Textarea
          key={String(textareaProps.defaultValue ?? "")}
          id={id}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "min-h-24 text-base md:text-sm",
            addon && "pb-12",
            className,
          )}
          {...textareaProps}
        />
        {addon && (
          <div className="absolute inset-x-2 bottom-2 flex items-center">
            {addon}
          </div>
        )}
      </div>
    </FieldFrame>
  );
}
