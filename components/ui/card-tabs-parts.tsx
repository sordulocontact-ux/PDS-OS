import { IconXmark } from "nucleo-sharp-essential";

import { buttonVariants } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { cn } from "@/lib/utils";

// The server-safe parts of CardTabs (components/ui/card-tabs.tsx): what a
// card of the row and its detail carry. A card component spreads
// `cardTabProps` on its own root and renders `CardTabCorners` inside it when
// open; the detail is `CardTabDetail`, given to CardTabs apart (`detail`),
// after the cards in the keyboard's order.

export const cardTabId = (key: string) => `tab-card-${key.replace(/\W/g, "-")}`;
export const cardTabDetailId = (key: string) =>
  `tab-detail-${key.replace(/\W/g, "-")}`;

/** The attributes of a card of the row: its key, open or not, the detail
 * it controls (`aria-expanded`, `aria-controls`). `interactive`: the card
 * opens or closes (a link or a button); a card alone stays open, no state
 * to say. */
export function cardTabProps(
  key: string,
  open: boolean,
  interactive = true,
): Record<string, string | boolean | undefined> {
  return {
    id: cardTabId(key),
    "data-tab-card": key,
    "data-tab-open": open ? "" : undefined,
    "aria-expanded": interactive ? open : undefined,
    "aria-controls": interactive && open ? cardTabDetailId(key) : undefined,
  };
}

/** The two inward corners of the open card (shown on the side where it
 * does not continue the detail's edge). */
export function CardTabCorners() {
  return (
    <>
      <span aria-hidden data-tab-corner="l" />
      <span aria-hidden data-tab-corner="r" />
    </>
  );
}

/** The detail of the open card, named by its card. `close`: a discreet ×
 * at its top right, back to the row with nothing open, level with the
 * detail's first row, whose end keeps room for it (`--tab-close-room`, read
 * by the head: `PersonCardBody`) so the two never overlap. */
export function CardTabDetail({
  tabKey,
  label,
  close,
  className,
  children,
}: {
  tabKey: string;
  // The card's name (« Mona Lys »), when the card's own label is a verb
  // (« Fermer Mona Lys »).
  label?: string;
  close?: { href: string; label: string } | null;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={cardTabDetailId(tabKey)}
      role="region"
      aria-label={label}
      aria-labelledby={label ? undefined : cardTabId(tabKey)}
      data-tab-detail={tabKey}
      className={className}
    >
      {close && (
        <ViewLink
          href={close.href}
          scroll={false}
          aria-label={close.label}
          data-tab-close=""
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-sm" }),
            "absolute top-5 right-3 z-[1] text-[color:var(--text-secondary)] max-sm:top-4",
          )}
        >
          <IconXmark aria-hidden className="size-4" />
        </ViewLink>
      )}
      {children}
    </section>
  );
}
