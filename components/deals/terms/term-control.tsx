"use client";

import { TermMoney } from "@/components/deals/terms/term-money";
import { TermParties } from "@/components/deals/terms/term-parties";
import { TermPreset } from "@/components/deals/terms/term-preset";
import { TermRights } from "@/components/deals/terms/term-rights";
import { TermText } from "@/components/deals/terms/term-text";
import { TermYesNo } from "@/components/deals/terms/term-yes-no";
import { termPresets } from "@/lib/deals/term-presets";
import type { RightsValue } from "@/lib/deals/term-rights";
import type { PartiesValue } from "@/lib/deals/term-shares";
import type { DealTerm, TermValue } from "@/lib/deals/terms";

/** What every term's control takes: the value it shows, where a complete
 * change goes, and whether what is typed is not a value yet. */
export type TermControlProps<V extends TermValue = TermValue> = {
  id: string;
  label: string;
  value: V | null;
  onChange: (value: V | null) => void;
  onIncomplete: (incomplete: boolean) => void;
  invalid: boolean;
  describedBy?: string;
};

/** Whether the control sits beside its label: one setting alone does, a text
 * or several fields take the whole width under it. */
export const besideLabel = (term: DealTerm) =>
  term.format !== "parties" &&
  term.format !== "rights" &&
  (term.format !== "text" || termPresets(term) !== null) &&
  term.format !== "custom";

/** The control of a term by its format (Sacha, 01/01/2027, proto « Négocier
 * un deal » v3): the usual answers in sight with « Autre », a split as its
 * shares side by side, a text. */
export function TermControl({
  term,
  artist,
  ...props
}: TermControlProps & {
  term: DealTerm;
  // The deal's artist, a party of a split and its usual credit.
  artist: string;
}) {
  const presets = termPresets(term);
  switch (term.format) {
    case "parties":
      return (
        <TermParties
          {...(props as TermControlProps<PartiesValue>)}
          artist={artist}
        />
      );
    case "rights":
      return <TermRights {...(props as TermControlProps<RightsValue>)} />;
    case "money":
    case "amount":
      return (
        <TermMoney
          {...(props as TermControlProps<TermValue<"money" | "amount">>)}
          format={term.format}
        />
      );
    case "yesno":
      return <TermYesNo {...(props as TermControlProps<TermValue<"yesno">>)} />;
    case "percent":
    case "text":
    case "custom":
      return presets ? (
        <TermPreset
          {...(props as TermControlProps<TermValue<"percent" | "text">>)}
          format={term.format === "percent" ? "percent" : "text"}
          presets={presets}
        />
      ) : (
        <TermText
          {...(props as TermControlProps<TermValue<"text" | "custom">>)}
          termKey={term.key}
          artist={artist}
        />
      );
  }
}
