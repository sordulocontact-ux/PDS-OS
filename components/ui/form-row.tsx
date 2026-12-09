import { FieldError } from "@/components/auth/form-message";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RequiredMark } from "@/components/ui/required-mark";
import { fieldLabelClass } from "@/components/ui/form-layout";
import { cn } from "@/lib/utils";

/**
 * A modal's form, in the order of the record's sheet it creates or changes
 * (Sacha 30/11/2026): one field after the other, each label above its
 * control on the whole width (Sacha 01/12/2026, proto « Toutes les
 * modales », in place of the label on the left: in a 520 px panel the
 * labels' column took a third of the width), 16 px between two fields.
 */
export function FormRows({ children }: { children: React.ReactNode }) {
  // 16 px between fields, each label above its control (Sacha 01/12/2026:
  // every modal stacked; the rows' 4 px suited a line per field).
  return (
    <div className="flex flex-col gap-4">
      {children}
    </div>
  );
}

/** One field: `htmlFor` ties the label to its control; `error` (red, with its
 * id for the control's aria-describedby) or else `hint` under the control. */
export function FormRow({
  label,
  htmlFor,
  required = false,
  hint,
  hintId,
  error,
  errorId,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: React.ReactNode;
  // The hint's id, for the control's aria-describedby.
  hintId?: string;
  error?: string | null;
  errorId?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      {htmlFor ? (
        <Label
          htmlFor={htmlFor}
          required={required}
          className={fieldLabelClass}
        >
          {label}
        </Label>
      ) : (
        <span className={fieldLabelClass}>
          {label}
          {required && <RequiredMark />}
        </span>
      )}
      <div className="flex min-w-0 flex-col gap-1.5">
        {children}
        {error ? (
          <FieldError id={errorId ?? `${htmlFor ?? "field"}-error`}>
            {error}
          </FieldError>
        ) : hint ? (
          <div
            id={hintId}
            className="text-caption text-[color:var(--text-secondary)]"
          >
            {hint}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** A text, number or date input in its row: required, error and hint said
 * as every field of the app (« * », red at the first try only). */
export function FormRowInput({
  id,
  label,
  hint,
  error,
  required = false,
  className,
  ...inputProps
}: Omit<React.ComponentProps<typeof Input>, "id" | "required"> & {
  id: string;
  label: string;
  hint?: React.ReactNode;
  error?: string | null;
  required?: boolean;
}) {
  const errorId = `${id}-error`;
  return (
    <FormRow
      label={label}
      htmlFor={id}
      required={required}
      hint={hint}
      error={error}
      errorId={errorId}
    >
      <Input
        id={id}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn("h-10 text-base md:text-sm", className)}
        {...inputProps}
      />
    </FormRow>
  );
}
