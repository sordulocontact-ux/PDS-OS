// What the answers of the step-by-step definition make (proto
// docs/protos/negociation-deal.html, v3): a screen's draft, what is missing
// on it said in words, the value the answers write, the draft a term already
// written starts from. The value is made here and written by the Server
// Action setDealTerm, which checks it again: never PO's. Client-safe.

import { OTHER, type FlowContext, type FlowStep } from "@/lib/deals/term-flow";
import {
  draftOf,
  rightsFromDraft,
  type RightsDraft,
} from "@/lib/deals/term-rights-input";
import type { DealTerm, TermValue } from "@/lib/deals/terms";
import { dealNegotiation } from "@/lib/i18n/fr/deal-negotiation";
import { FULL, unitsOf } from "@/lib/legal/splits/shares";
import { parseAmount } from "@/lib/utils/money";

const t = dealNegotiation.define;

/** What a screen holds: the tile chosen, the field typed, the person of the
 * Réseau named (the artist's other publisher). */
export type FlowDraft = {
  pick: string | null;
  field: string;
  contact: { id: string; name: string } | null;
};

export const emptyDraft = (): FlowDraft => ({
  pick: null,
  field: "",
  contact: null,
});

/** A share typed or chosen as units, strictly between 0 and `max`. */
function shareOf(draft: FlowDraft, max: number): number | null {
  // A tile's key is its share in units; « Autre » has its field.
  const units =
    draft.pick !== null && draft.pick !== OTHER
      ? Number(draft.pick)
      : unitsOf(draft.field);
  return units !== null && Number.isInteger(units) && units > 0 && units <= max
    ? units
    : null;
}

/** The artist's rights, as the form of the term reads the three screens. */
const rightsDraft = (drafts: FlowDraft[]): RightsDraft => ({
  ...draftOf(null),
  role: (drafts[0]?.pick as RightsDraft["role"]) ?? null,
  creator: drafts[1]?.field ?? "",
  publisher: (drafts[2]?.pick as RightsDraft["publisher"]) ?? null,
  contact: drafts[2]?.contact ?? null,
});

/** What is missing on screen `i`, said in words; null when it can go on. */
export function stepError(
  term: DealTerm,
  steps: FlowStep[],
  i: number,
  draft: FlowDraft,
): string | null {
  const step = steps[i];
  if (step.choices.length > 0 && draft.pick === null) return t.need;
  const field = step.field(draft.pick);
  const typed = draft.field.trim();
  if (field && field.long && !typed) return t.errors.text;
  if (term.format === "rights") {
    const errors = rightsFromDraft({
      ...rightsDraft([]),
      role: "to_confirm",
      creator: i === 1 ? typed : "1",
      publisher: i === 2 ? (draft.pick as RightsDraft["publisher"]) : "none",
      contact: draft.contact,
    });
    if ("errors" in errors) {
      if (i === 1) return errors.errors.creator ?? errors.errors.rest ?? null;
      if (i === 2) return errors.errors.contact ?? null;
    }
    return null;
  }
  if (!field || field.long) return null;
  if (term.format === "parties" && shareOf(draft, FULL - 1) === null)
    return t.errors.share;
  if (term.format === "percent" && shareOf(draft, FULL) === null)
    return t.errors.royalties;
  if (
    (term.format === "money" || term.format === "amount") &&
    parseAmount(typed) === null
  )
    return t.errors.amount;
  if ((term.format === "text" || term.format === "custom") && !typed)
    return t.errors.text;
  return null;
}

/** The value the answers write, or null when one is missing. */
export function valueOfDrafts(
  term: DealTerm,
  drafts: FlowDraft[],
  ctx: FlowContext,
): TermValue | null {
  const draft = drafts[0] ?? emptyDraft();
  const typed = draft.field.trim();
  switch (term.format) {
    case "rights": {
      const read = rightsFromDraft(rightsDraft(drafts));
      return "value" in read ? read.value : null;
    }
    case "parties": {
      const units = shareOf(draft, FULL - 1);
      return units === null
        ? null
        : {
            shares: [
              { party: { kind: "pds" }, units },
              {
                party: { kind: "artist", name: ctx.artist },
                units: FULL - units,
              },
            ],
          };
    }
    case "percent": {
      const units = shareOf(draft, FULL);
      return units === null ? null : { units };
    }
    case "money": {
      if (draft.pick === "none") return { mode: "advance", cents: 0 };
      const cents = parseAmount(typed);
      return cents !== null &&
        (draft.pick === "advance" || draft.pick === "fee")
        ? { mode: draft.pick, cents }
        : null;
    }
    case "amount": {
      const cents = parseAmount(typed);
      return cents === null ? null : { cents };
    }
    case "yesno":
      return draft.pick === "yes" || draft.pick === "no"
        ? {
            yes: draft.pick === "yes",
            detail: draft.pick === "yes" ? typed || null : null,
          }
        : null;
    case "text":
    case "custom": {
      const text =
        draft.pick !== null && draft.pick !== OTHER ? draft.pick : typed;
      return text ? { text } : null;
    }
  }
}
