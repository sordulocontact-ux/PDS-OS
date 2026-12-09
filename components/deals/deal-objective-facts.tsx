import type { ComponentType } from "react";
import {
  IconMicrophone,
  IconMoneyBillCoin,
  IconMsgPen2,
  IconOffice,
  IconStar,
  IconUser,
} from "nucleo-sharp-essential";

import {
  advanceText,
  rangeText,
  restOf,
  type DealObjective,
} from "@/lib/deals/objective";
import { dealObjective } from "@/lib/i18n/fr/deal-objective";
import { cn } from "@/lib/utils";

const t = dealObjective;

// « Entre 50 % et 70 % »: a value read alone starts with a capital (Sacha
// 01/12/2026); PO's sentence keeps the lowercase range.
const upperFirst = (text: string) =>
  text.charAt(0).toLocaleUpperCase("fr-FR") + text.slice(1);

type Fact = {
  key: string;
  label: string;
  value: string;
  icon: ComponentType<{ className?: string }>;
};

/**
 * A negotiation objective to read (proto « Parcours d'un deal », `objKV`):
 * in a card like the facts above it (Sacha 01/12/2026), the shares first
 * under « Part du master » — PDS, each other party and the artist's rest
 * (computed), each by its name alone — then the terms — advance, credits,
 * why —, one line a fact with its icon and label in grey, its value beside,
 * with a capital. In its section, a card; `bare` in « Maintenant », itself a
 * card: no frame in a frame (DESIGN.md, Sacha 01/12/2026), its groups still
 * parted by a line.
 */
export function DealObjectiveFacts({
  objective,
  artist,
  bare = false,
}: {
  objective: DealObjective;
  artist: string;
  bare?: boolean;
}) {
  const rest = restOf([objective.pds, ...objective.parties]);
  const shares: Fact[] = [
    {
      key: "pds",
      label: t.pds,
      value: upperFirst(rangeText(objective.pds)),
      icon: IconOffice,
    },
    ...objective.parties.map((p) => ({
      key: p.contactId,
      label: p.name,
      value: upperFirst(rangeText(p)),
      icon: IconUser,
    })),
    // Even with PDS alone beside the artist: the director reads both
    // shares (Sacha 01/12/2026).
    {
      key: "artist",
      label: artist,
      value: upperFirst(rest ? rangeText(rest) : t.rest),
      icon: IconMicrophone,
    },
  ];
  const terms: Fact[] = [
    {
      key: "advance",
      label: t.fields.advance,
      value: advanceText(objective.advanceMaxCents),
      icon: IconMoneyBillCoin,
    },
    ...(objective.credits
      ? [
          {
            key: "credits",
            label: t.fields.credits,
            value: objective.credits,
            icon: IconStar,
          },
        ]
      : []),
    ...(objective.why
      ? [
          {
            key: "why",
            label: t.fields.why,
            value: objective.why,
            icon: IconMsgPen2,
          },
        ]
      : []),
  ];
  return (
    <div
      className={cn(
        "flex flex-col divide-y divide-[var(--border-hairline)] text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)]",
        !bare &&
          "rounded-xl border border-[color:var(--border-hairline)] bg-card px-4",
      )}
    >
      {[
        { key: "shares", title: t.fields.master, facts: shares },
        { key: "terms", title: null, facts: terms },
      ].map(({ key, title, facts: group }) => (
        <div
          key={key}
          className={cn(
            "flex flex-col gap-2.5 py-3.5",
            bare && "first:pt-0 last:pb-0",
          )}
        >
          {/* The shares' one label, over PDS and each party alike. */}
          {title && <p className="font-medium">{title}</p>}
          <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-[minmax(8.5rem,13rem)_minmax(0,1fr)] sm:items-start sm:gap-y-2.5">
            {group.map((fact) => (
              <div key={fact.key} className="flex flex-col gap-0.5 sm:contents">
                <dt className="flex min-w-0 items-center gap-2 text-[color:var(--text-secondary)]">
                  <fact.icon className="size-4 shrink-0 self-center" />
                  <span className="truncate">{fact.label}</span>
                </dt>
                <dd
                  className={
                    fact.key === "why"
                      ? "whitespace-pre-line"
                      : "font-medium break-words"
                  }
                >
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
