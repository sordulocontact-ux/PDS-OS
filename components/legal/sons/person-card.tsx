import { cva } from "class-variance-authority";
import { IconPlus } from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import { Avatar } from "@/components/ui/avatar";
import { CardTabCorners, cardTabProps } from "@/components/ui/card-tabs-parts";
import { StatusDot } from "@/components/ui/status-dot";
import { ViewLink } from "@/components/ui/view-link";
import type { Tone } from "@/lib/ui/state-tones";
import { cn } from "@/lib/utils";

// The card's frame, as FactCard and FactSlot draw theirs: a card that reads,
// a dashed slot still to fill, red once a sending was tried, the open card
// across the whole row with its controls.
const frame = cva("flex min-w-0 flex-col gap-2 rounded-xl p-4 text-left", {
  variants: {
    // `compact`: a person named only (a call's participants), no foot.
    size: { default: "min-h-28", compact: "justify-center" },
    kind: {
      card: "border border-[color:var(--border-hairline)] bg-card",
      slot: "border-[1.5px] border-dashed border-[color:var(--border-default)] bg-transparent",
      error: "border-[1.5px] border-dashed border-error bg-transparent",
      open: "col-span-full gap-4 border border-[color:var(--border-hairline)] bg-[var(--control-bg-soft)]",
    },
    interactive: {
      true: "cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--selection)]",
      false: "",
    },
  },
  compoundVariants: [
    {
      kind: "card",
      interactive: true,
      className: "hover:border-[color:var(--border-default)]",
    },
    {
      kind: ["slot", "error"],
      interactive: true,
      className:
        "hover:border-[color:var(--border-hover)] hover:bg-[color:var(--surface-soft)]",
    },
  ],
  defaultVariants: { kind: "card", interactive: false, size: "default" },
});

// In a row whose card is open (CardTabs `data-tabs="column"`, Sacha
// 09/12/2026): one compact line — small initials, name and role, the state
// as a dot —, never a table's row. Written whole for Tailwind to see them.
const COMPACT = {
  frame:
    "group-data-[tabs=column]/tabs:min-h-0 group-data-[tabs=column]/tabs:flex-row group-data-[tabs=column]/tabs:items-center group-data-[tabs=column]/tabs:gap-2.5 group-data-[tabs=column]/tabs:px-3 group-data-[tabs=column]/tabs:py-2.5 group-data-[tabs=column]/tabs:focus-visible:outline-offset-[-2px]",
  who: "group-data-[tabs=column]/tabs:flex-1",
  avatar: "group-data-[tabs=column]/tabs:size-6",
  name: "group-data-[tabs=column]/tabs:truncate group-data-[tabs=column]/tabs:text-body-sm",
  quiet: "group-data-[tabs=column]/tabs:font-normal",
  sub: "group-data-[tabs=column]/tabs:truncate",
  only: "hidden group-data-[tabs=column]/tabs:block group-data-[tabs=column]/tabs:truncate",
  foot: "group-data-[tabs=column]/tabs:hidden",
  dot: "hidden group-data-[tabs=column]/tabs:inline-flex",
};

/**
 * A person of the Juridique's Dossier as a card (proto « Cartes », Sacha
 * 04/12/2026: « pour le juridique je veux des cards »): their initials and
 * name, `sub` under it (their role, at the Confirmation), then at the foot
 * what is known of them, `value` in bold (an agreement) or `text` in the
 * secondary ink (their roles), and `note` under it (a quote, a reason).
 * `slot`: nothing known yet, the card dashed with « + slot ». `error`: said
 * in red in its place once a sending was tried. `onClick`: the whole card
 * opens it; `children`: open, the controls across the row (only the open
 * card has any). `href`: the whole card is a link (« Accords », a person's
 * card opens at their address, audit du 04/12/2026); `icon` in place of the
 * initials (a work borrowed, not a person). `tab`: a card of a row whose
 * detail opens beside it (CardTabs, « Accords », Sacha 07/12/2026): open,
 * it draws itself as the tab of that detail; the link then closes it. In a
 * row whose card is open, every card is compact (`COMPACT`), its state a
 * dot (`tab.dot`).
 */
export function PersonCard({
  id,
  name,
  sub,
  value,
  text,
  note,
  slot,
  error,
  errorId,
  onClick,
  actionLabel,
  children,
  compact = false,
  href,
  icon,
  aside,
  tab,
}: {
  id?: string;
  // Empty: a person still to choose (the open card shows no head).
  name: string;
  sub?: string | null;
  value?: ReactNode;
  text?: ReactNode;
  note?: ReactNode;
  slot?: string;
  error?: string | null;
  errorId?: string;
  onClick?: () => void;
  actionLabel?: string;
  children?: ReactNode;
  // Only who they are (a call's or a session's participants): no room kept
  // for a foot (calls-sessions-plan audit, 05/12/2026).
  compact?: boolean;
  href?: string;
  icon?: ReactNode;
  // On the right of the head: a share in large (a split, audit du
  // Juridique du 04/12/2026, lot 4).
  aside?: ReactNode;
  tab?: { key: string; open: boolean; dot?: { tone: Tone; label: string } };
}) {
  const size = compact ? "compact" : "default";
  const who = name ? (
    <span className={cn("flex min-w-0 items-center gap-2.5", COMPACT.who)}>
      {icon ? (
        <span
          aria-hidden
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--control-bg-soft)] text-[color:var(--text-secondary)] [&_svg]:size-4",
            COMPACT.avatar,
          )}
        >
          {icon}
        </span>
      ) : (
        <Avatar name={name} pictureUrl={null} className={COMPACT.avatar} />
      )}
      <span className="flex min-w-0 flex-col">
        <span
          className={cn(
            "font-semibold break-words",
            COMPACT.name,
            !tab?.open && COMPACT.quiet,
          )}
        >
          {name}
        </span>
        {sub && (
          <span
            className={cn(
              "text-caption break-words text-[color:var(--text-secondary)]",
              COMPACT.sub,
            )}
          >
            {sub}
          </span>
        )}
        {/* Compact without a role: its state in words under the name. */}
        {!sub && text !== undefined && (
          <span className={cn("text-caption", COMPACT.only)}>{text}</span>
        )}
      </span>
    </span>
  ) : null;
  const head =
    who && aside !== undefined ? (
      <span className="flex min-w-0 items-start justify-between gap-3">
        {who}
        <span className="shrink-0">{aside}</span>
      </span>
    ) : (
      who
    );

  if (children !== undefined)
    return (
      <div id={id} className={frame({ kind: "open", size })}>
        {head}
        {children}
      </div>
    );

  const empty = slot !== undefined;
  const foot = empty ? (
    <span
      id={error ? errorId : undefined}
      className={cn(
        "mt-auto flex items-center gap-1.5 text-body-sm font-semibold text-[color:var(--text-secondary)]",
        error && "text-error",
        !onClick && !error && "font-normal text-[color:var(--text-tertiary)]",
      )}
    >
      {(onClick || error) && (
        <IconPlus aria-hidden className="size-3.5 shrink-0" />
      )}
      {error ?? slot}
    </span>
  ) : (
    <span className={cn("mt-auto flex min-w-0 flex-col gap-1", COMPACT.foot)}>
      {value !== undefined && (
        <span className="text-body-md font-semibold break-words">{value}</span>
      )}
      {text !== undefined && (
        <span className="text-body-sm break-words text-[color:var(--text-secondary)]">
          {text}
        </span>
      )}
      {note}
      {error && (
        <span id={errorId} className="text-xs font-medium text-error">
          {error}
        </span>
      )}
    </span>
  );
  const kind = error ? "error" : empty ? "slot" : "card";
  const tabbed = tab ? cardTabProps(tab.key, tab.open, Boolean(href)) : {};
  const corners = tab?.open ? <CardTabCorners /> : null;
  const dot = tab?.dot && (
    <StatusDot
      tone={tab.dot.tone}
      label={tab.dot.label}
      className={COMPACT.dot}
    />
  );
  if (href)
    return (
      <ViewLink
        id={id}
        {...tabbed}
        href={href}
        scroll={false}
        aria-label={actionLabel}
        className={cn(frame({ kind, interactive: true, size }), COMPACT.frame)}
      >
        {head}
        {foot}
        {dot}
        {corners}
      </ViewLink>
    );
  if (!onClick)
    return (
      <div
        id={id}
        {...tabbed}
        className={cn(frame({ kind, size }), COMPACT.frame)}
      >
        {head}
        {foot}
        {dot}
        {corners}
      </div>
    );
  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      aria-label={actionLabel}
      aria-describedby={error ? errorId : undefined}
      // The first card in red takes the focus after a sending.
      data-missing={error ? "" : undefined}
      className={cn(frame({ kind, interactive: true, size }), COMPACT.frame)}
    >
      {head}
      {foot}
    </button>
  );
}
