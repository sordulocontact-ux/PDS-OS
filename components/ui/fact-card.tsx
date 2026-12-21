import {
  IconPenWriting2,
  IconPlus,
} from "nucleo-sharp-essential";
import type { ComponentType, ReactNode } from "react";

import { IconAction } from "@/components/ui/icon-action";
import { StatusDot } from "@/components/ui/status-dot";
import { cn } from "@/lib/utils";
import type { Tone } from "@/lib/ui/state-tones";

type FactIcon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

/** The label of a card, with its icon before it when it has one (the
 * Planche, Sacha 04/12/2026: no fill, the secondary ink). */
function FactLabel({ label, icon: Icon }: { label: string; icon?: FactIcon }) {
  return (
    <span className="flex items-center gap-1.5 text-caption text-[color:var(--text-secondary)]">
      {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
      {label}
    </span>
  );
}

/**
 * A fact as a card (Sacha 20/11/2026, proto « Fiche d'un deal » v2: « il y
 * a pas un autre moyen que des tableaux ? »): its label small and grey, its
 * value at reading size in bold (a figure as words, 02/12/2026), then its state as a dot
 * at the bottom (no author nor day: Sacha 02/12/2026). `onClick` makes the whole
 * card the button that opens it (its words in `actionLabel`, for a screen
 * reader). `action`: a button of its own at the bottom right (« Changer »),
 * never with `onClick`. `note`: under the value, where it comes from (a
 * passage of a call; no sparkle before the label, Sacha 02/12/2026). `onEdit`: a
 * pencil at the bottom right, shown on hover or focus (always on a touch
 * screen), when the card holds links of its own (Sacha 23/11 and
 * 02/12/2026). `badge`: a pill at the right of the label. `icon`: before
 * the label. `prose`: a long text value (a constraint in several sentences,
 * the Brief de cadrage, Sacha 04/12/2026) read at the regular weight, its
 * line breaks kept. `error`: said in red under the value once a sending was
 * tried, the border red too; `id` to give it the focus. `className`: its
 * room in the grid (`col-span-*`). Laid out by `FactCards`.
 */
export function FactCard({
  label,
  icon,
  value,
  state,
  onClick,
  actionLabel,
  action,
  note,
  onEdit,
  editLabel,
  badge,
  prose = false,
  large = false,
  error,
  id,
  className,
}: {
  label: string;
  value: ReactNode;
  state?: { tone: Tone; label: string } | null;
  onClick?: () => void;
  actionLabel?: string;
  action?: ReactNode;
  // Under the value: where a proposed value comes from (ProposalSource).
  note?: ReactNode;
  onEdit?: () => void;
  editLabel?: string;
  // A pill on the label's line, at its right (a term against the objective).
  badge?: ReactNode;
  icon?: FactIcon;
  prose?: boolean;
  // The value a size up (text-body-xl): the terms of a deal, read as the
  // page's content (Sacha 17/12/2026: « agrandis un peu les informations »).
  large?: boolean;
  error?: string | null;
  id?: string;
  className?: string;
}) {
  const body = (
    <>
      <span className="flex flex-wrap items-center justify-between gap-2">
        <FactLabel label={label} icon={icon} />
        {badge}
      </span>
      {/* One size for every value, words or figures (Sacha 02/12/2026:
          « harmonise les titres »). */}
      <span
        className={cn(
          large ? "text-body-xl break-words" : "text-body-md break-words",
          prose
            ? "leading-relaxed font-normal whitespace-pre-line text-pretty"
            : "font-semibold",
        )}
      >
        {value}
      </span>
      {note}
      {error && (
        <span className="text-body-sm font-semibold text-error">{error}</span>
      )}
      {(state || action) && (
        <span
          className={cn(
            "mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-1",
            // The pencil's room, at its right.
            onEdit && "pr-10",
          )}
        >
          {state && <StatusDot tone={state.tone} label={state.label} showLabel />}
          {action}
        </span>
      )}
    </>
  );
  const frame = cn(
    "flex min-w-0 flex-col gap-1.5 rounded-xl border border-[color:var(--border-hairline)] bg-card p-4 text-left",
    error && "border-error",
    className,
  );
  if (onEdit)
    return (
      <div id={id} className={cn(frame, "group/card relative")}>
        {body}
        <span className="absolute right-2.5 bottom-2.5 transition-opacity duration-[var(--duration-fast)] [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-focus-within/card:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover/card:opacity-100">
          <IconAction
            label={editLabel ?? ""}
            icon={IconPenWriting2}
            variant="ghost"
            size="icon-sm"
            onClick={onEdit}
          />
        </span>
      </div>
    );
  if (!onClick)
    return (
      <div id={id} className={frame}>
        {body}
      </div>
    );
  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      aria-label={actionLabel}
      className={cn(
        frame,
        "cursor-pointer transition-colors hover:border-[color:var(--border-default)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--selection)]",
      )}
    >
      {body}
    </button>
  );
}

/**
 * A fact still to write, in the place of its card (Sacha 22/11/2026, proto
 * « Termes à définir » v2 « Emplacements vides »: Ibé finds a table to edit
 * « algorithmique »): dashed, no fill, its label, then « + Définir » at the
 * bottom. `onClick` makes it
 * the button that fills it; without, it says `emptyLabel`. In `FactCards`.
 * `icon`: before the label, kept while empty. `error`: said in red in its
 * place once a sending was tried (the Planche), its border red too; `id` to
 * give it the focus.
 */
export function FactSlot({
  label,
  actionText,
  emptyLabel,
  onClick,
  actionLabel,
  icon,
  error,
  id,
  className,
  action,
}: {
  label: string;
  // « Définir », shown when the slot can be filled.
  actionText: string;
  // « À définir », for whoever only reads.
  emptyLabel: string;
  onClick?: () => void;
  actionLabel?: string;
  icon?: FactIcon;
  error?: string | null;
  id?: string;
  className?: string;
  // A link of its own under `emptyLabel` (« Aller au Catalogue »: what is
  // filled in another module), never with `onClick`.
  action?: ReactNode;
}) {
  const body = action ? (
    <>
      <FactLabel label={label} icon={icon} />
      <span className="mt-auto flex flex-col items-start gap-2 pt-1">
        <span
          className={cn(
            "text-body-sm font-semibold text-[color:var(--text-secondary)]",
            error && "text-error",
          )}
        >
          {error ?? emptyLabel}
        </span>
        {action}
      </span>
    </>
  ) : (
    <>
      <FactLabel label={label} icon={icon} />
      <span
        className={cn(
          "mt-auto flex items-center gap-1.5 pt-1 text-body-sm font-semibold text-[color:var(--text-secondary)]",
          error && "text-error",
        )}
      >
        {onClick ? (
          <>
            <IconPlus aria-hidden className="size-3.5 shrink-0" />
            {error ?? actionText}
          </>
        ) : (
          <span className="font-normal text-[color:var(--text-tertiary)]">
            {emptyLabel}
          </span>
        )}
      </span>
    </>
  );
  const frame = cn(
    "flex min-h-28 min-w-0 flex-col gap-1.5 rounded-xl border-[1.5px] border-dashed border-[color:var(--border-default)] bg-transparent p-4 text-left",
    error && "border-error",
    className,
  );
  if (!onClick) return <div id={id} className={frame}>{body}</div>;
  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      aria-label={actionLabel}
      className={cn(
        frame,
        "cursor-pointer transition-colors hover:border-[color:var(--border-hover)] hover:bg-[color:var(--surface-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--selection)]",
      )}
    >
      {body}
    </button>
  );
}

/** Fact cards in a grid that follows the room it has: one column on a
 * phone, two, then three. */
export function FactCards({ children }: { children: ReactNode }) {
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-3">
        {children}
      </div>
    </div>
  );
}
