import type { ComponentType, ReactNode } from "react";

import { ViewLink } from "@/components/ui/view-link";
import { cn } from "@/lib/utils";

const frame =
  "flex min-h-56 min-w-0 flex-col gap-3 rounded-2xl border border-[color:var(--border-hairline)] p-[18px] text-left no-underline";

const footText = "text-caption text-[color:var(--text-tertiary)]";

/**
 * A card that says one thing in a sentence (new style, after Midday:
 * Finance's overview, then the home since Ibé's meeting of 30/11/2026): its
 * subject with an icon, one sentence where the figures are in bold
 * (`<Strong>`), then a figure or a small visual at the foot, and what a click
 * opens. The whole card is the link; with `linkOn="foot"` only the foot is,
 * so the visual may hold links of its own (the next calls). Without `href`
 * it only says (the brief), on a tinted ground.
 */
export function SentenceCard({
  icon: Icon,
  title,
  href,
  linkOn = "card",
  foot,
  children,
  figure,
  visual,
  className,
}: {
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  href?: string;
  linkOn?: "card" | "foot";
  // What a click opens, or the source of what the card says.
  foot: string;
  // The sentence; none when the card only lists (CardLinks in `visual`).
  children?: ReactNode;
  // A figure in large, at the foot.
  figure?: { text: string; tone?: "danger" };
  // A small chart or list, at the foot.
  visual?: ReactNode;
  // Its place in a grid (a span), never a restyle.
  className?: string;
}) {
  const footNode =
    href && linkOn === "foot" ? (
      <ViewLink
        href={href}
        className={cn(
          footText,
          "w-fit no-underline hover:text-[color:var(--text-secondary)] hover:underline",
        )}
      >
        {foot}
      </ViewLink>
    ) : (
      <span className={footText}>{foot}</span>
    );
  const body = (
    <>
      <span className="flex items-center gap-2 text-caption text-[color:var(--text-secondary)]">
        {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
        {title}
      </span>
      {children ? (
        <p className="text-body-md text-pretty text-[color:var(--text-secondary)]">
          {children}
        </p>
      ) : (
        // A card that only lists: the list right under its title.
        visual
      )}
      <div className="mt-auto flex flex-col gap-3">
        {figure && (
          <span
            className={cn(
              "text-display-md tabular-nums",
              figure.tone === "danger"
                ? "text-[color:var(--error)]"
                : "text-[color:var(--text-primary)]",
            )}
          >
            {figure.text}
          </span>
        )}
        {children && visual}
        {footNode}
      </div>
    </>
  );
  if (!href)
    return (
      <div className={cn(frame, "bg-[var(--surface-soft)]", className)}>
        {body}
      </div>
    );
  if (linkOn === "foot")
    return <div className={cn(frame, "bg-card", className)}>{body}</div>;
  return (
    <ViewLink
      href={href}
      className={cn(
        frame,
        "bg-card text-inherit transition-[background-color,border-color] duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:border-[color:var(--border-default)] hover:bg-[var(--surface-soft)]",
        className,
      )}
    >
      {body}
    </ViewLink>
  );
}

/** What stands out in a card's sentence, in bold: a figure (an amount, a
 * date) in the figures' type, or `text` (a name, an action) in the text's. */
export function Strong({
  text = false,
  children,
}: {
  text?: boolean;
  children: ReactNode;
}) {
  return (
    <strong
      className={cn(
        "font-semibold text-[color:var(--text-primary)]",
        !text && "tabular-nums",
      )}
    >
      {children}
    </strong>
  );
}
