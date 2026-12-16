// The drafts the step-by-step definition starts from when a term already
// written is reopened by its segment (proto docs/protos/negociation-deal.html,
// v3): its answer chosen when it is one of the tiles, else « Autre ».
// Client-safe.

import { OTHER, type FlowStep } from "@/lib/deals/term-flow";
import { emptyDraft, type FlowDraft } from "@/lib/deals/term-flow-value";
import type { RightsValue } from "@/lib/deals/term-rights";
import { pdsUnitsOf, type PartiesValue } from "@/lib/deals/term-shares";
import type { DealTerm, TermValue } from "@/lib/deals/terms";
import { exactShare } from "@/lib/legal/splits/shares";
import { amountInput } from "@/lib/utils/money";

/** The screens' drafts a term already written starts from (reopened by its
 * segment): its answer chosen when it is one of the tiles, else « Autre ». */
export function draftsOfTerm(term: DealTerm, steps: FlowStep[]): FlowDraft[] {
  const blank = steps.map(emptyDraft);
  const value = term.state === "to_define" ? null : term.value;
  if (!value) return blank;
  const pickOr = (i: number, key: string, typed: string): FlowDraft =>
    steps[i].choices.some((c) => c.key === key)
      ? { ...emptyDraft(), pick: key }
      : {
          ...emptyDraft(),
          pick: steps[i].choices.length ? OTHER : null,
          field: typed,
        };
  switch (term.format) {
    case "rights": {
      const v = value as RightsValue;
      const p = v.publisher;
      return [
        { ...emptyDraft(), pick: v.role },
        {
          ...emptyDraft(),
          field: v.creatorUnits ? exactShare(v.creatorUnits) : "",
        },
        {
          ...emptyDraft(),
          pick: p.kind === "contact" ? "other" : p.kind,
          contact:
            p.kind === "contact" ? { id: p.contactId, name: p.name } : null,
        },
      ];
    }
    case "parties": {
      const units = pdsUnitsOf(value as PartiesValue);
      return units === null
        ? blank
        : [pickOr(0, String(units), exactShare(units))];
    }
    case "percent": {
      const units = (value as TermValue<"percent">).units;
      return [pickOr(0, String(units), exactShare(units))];
    }
    case "money": {
      const v = value as TermValue<"money">;
      return [
        v.cents === 0 && v.mode === "advance"
          ? { ...emptyDraft(), pick: "none" }
          : { ...emptyDraft(), pick: v.mode, field: amountInput(v.cents) },
      ];
    }
    case "amount":
      return [
        {
          ...emptyDraft(),
          field: amountInput((value as TermValue<"amount">).cents),
        },
      ];
    case "yesno": {
      const v = value as TermValue<"yesno">;
      return [
        { ...emptyDraft(), pick: v.yes ? "yes" : "no", field: v.detail ?? "" },
      ];
    }
    case "text":
    case "custom": {
      const text = (value as TermValue<"text">).text;
      return [
        steps[0].choices.length
          ? pickOr(0, text, text)
          : { ...emptyDraft(), field: text },
      ];
    }
  }
}
