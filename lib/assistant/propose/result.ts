import "server-only";

import { isBatchable } from "@/lib/assistant/draft-batch";
import { saveDraft } from "@/lib/assistant/draft-save";
import type { DraftProposal, WrittenRecord } from "@/lib/assistant/drafts";
import type { Source } from "@/lib/assistant/sources";
import type { Verbatim } from "@/lib/assistant/verbatim";
import type { Access } from "@/lib/auth/access";
import { fr } from "@/lib/i18n/fr";

export type ProposeContext = {
  access: Access;
  verbatim: Verbatim;
  // The page PO was opened from: "this project" when none is named.
  pagePath?: string | null;
};

/**
 * What a propose_* function returns: the draft for the card, and facts for
 * the model (what is proposed, what could not be). Nothing is written.
 */
export function proposalResult({
  source,
  ...proposal
}: DraftProposal & { source: Source | null }) {
  const t = fr.assistant.drafts;
  return {
    proposal,
    facts: [
      t.ready(proposal.title),
      ...proposal.changes.map((c) => `${c.label} : ${c.after}`),
      ...proposal.warnings,
    ],
    sources: source ? [source] : [],
  };
}

/**
 * Several drafts from one call (the budgets of a pasted table): one card
 * each, reviewed one after the other (`draftsOf`). Nothing is written.
 */
export function proposalsResult(
  proposals: DraftProposal[],
  extra: { warnings?: string[]; sources?: Source[] } = {},
) {
  const t = fr.assistant.drafts;
  return {
    proposals,
    facts: [
      ...proposals.flatMap((p) => [
        t.ready(p.title),
        ...p.changes.map((c) => `${c.label} : ${c.after}`),
        ...p.warnings,
      ]),
      ...(extra.warnings ?? []),
    ],
    sources: extra.sources ?? [],
  };
}

/**
 * Budgets and spends asked for by the user (Sacha, 07/12/2026: « presque pas
 * de validation »): each draft complete and without a doubt (no warning: the
 * amount, the budget, every value found by code in the user's words) is
 * saved at once, in order, under the reader's session; the others, and any
 * refused, stay drafts to validate one at a time (DraftBatchCard).
 */
export async function settleProposals(
  proposals: DraftProposal[],
  extra: { warnings?: string[]; sources?: Source[] } = {},
) {
  const t = fr.assistant.drafts;
  const written: WrittenRecord[] = [];
  const left: DraftProposal[] = [];
  for (const proposal of proposals) {
    if (!isBatchable(proposal) || proposal.warnings.length > 0) {
      left.push(proposal);
      continue;
    }
    const outcome = await saveDraft(proposal.draft);
    if (!outcome.ok) {
      left.push({ ...proposal, warnings: [outcome.error] });
      continue;
    }
    const note = outcome.already
      ? t.alreadyThere
      : outcome.skipped
        ? t.skippedThere(outcome.skipped)
        : undefined;
    written.push({
      title: proposal.title,
      // The title already says the name: the other values only.
      detail: proposal.changes
        .filter((c) => !proposal.title.includes(c.after))
        .map((c) => c.after)
        .join(" · "),
      link: outcome.link,
      ...(note ? { note } : {}),
    });
  }
  const drafts = proposalsResult(left, extra);
  return {
    written,
    proposals: left,
    facts: [
      ...written.map((w) =>
        w.note === t.alreadyThere
          ? t.alreadyFact(w.title)
          : t.written(w.title, w.detail, w.note),
      ),
      ...(left.length ? [t.leftToValidate(left.length)] : []),
      ...drafts.facts,
    ],
    sources: drafts.sources,
  };
}
