import { FieldError } from "@/components/auth/form-message";
import { RequiredMark } from "@/components/ui/required-mark";
import { cn } from "@/lib/utils";

/**
 * One setting in a group of Paramètres (inside `Rows`): what it is on the
 * left, with a line saying more when it needs one, the control on the
 * right; one under the other on a phone. As Accordee's settings, and as the
 * Snowflake preferences and the Productboard properties: the control is
 * already there, nothing to open to learn how to fill it.
 *
 * `htmlFor`: the control's id, so the label names it (and a click on the
 * label reaches it). `required`: the « * » after the label, nothing for an
 * optional one. `error` / `errorId`: why a required value is missing, in red
 * under the line (the control's `aria-describedby` names `errorId`).
 * `stack`: the control under the text on the whole width (a text zone, a
 * group of chips) instead of beside it. `hint`: right after the label, an ⓘ
 * saying where a value already there comes from (`FactSourceHint`).
 * `note`: under the description, what the code says of the value (out of the
 * objective). `below`: under the row on its whole width, whatever the layout
 * (what was said in a call, to confirm).
 * `action`: a gesture on the row itself, at the end of the label's line
 * (« M'aider à l'écrire », removing an optional field).
 */
export function SettingsRow({
  label,
  htmlFor,
  description,
  required = false,
  error,
  errorId,
  stack = false,
  hint,
  note,
  below,
  action,
  children,
}: {
  label: string;
  htmlFor?: string;
  description?: string;
  required?: boolean;
  error?: string | null;
  errorId?: string;
  stack?: boolean;
  hint?: React.ReactNode;
  note?: React.ReactNode;
  below?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const name = (
    <>
      {label}
      {required && <RequiredMark />}
    </>
  );
  const nameClass = "text-body-md font-medium text-[color:var(--text-primary)]";
  const title = htmlFor ? (
    <label htmlFor={htmlFor} className={nameClass}>
      {name}
    </label>
  ) : (
    <span className={nameClass}>{name}</span>
  );
  const words = (
    <div className="grid min-w-0 gap-0.5">
      {hint ? (
        <span className="flex items-center gap-1">
          {title}
          {hint}
        </span>
      ) : (
        title
      )}
      {description && (
        <span className="text-body-sm text-[color:var(--text-secondary)]">
          {description}
        </span>
      )}
      {note}
      {error && (
        <FieldError id={errorId ?? `${htmlFor ?? label}-error`}>
          {error}
        </FieldError>
      )}
    </div>
  );
  return (
    <li
      className={cn(
        "flex gap-x-6 gap-y-3 px-5 py-4",
        stack ? "flex-col" : "flex-wrap items-center justify-between",
      )}
    >
      {action && stack ? (
        <div className="flex items-start justify-between gap-3">
          {words}
          <div className="shrink-0">{action}</div>
        </div>
      ) : (
        words
      )}
      <div className={cn("max-w-full", stack ? "w-full" : "shrink-0")}>
        {action && !stack ? (
          <div className="flex items-center gap-2">
            {children}
            {action}
          </div>
        ) : (
          children
        )}
      </div>
      {below && <div className="w-full">{below}</div>}
    </li>
  );
}
