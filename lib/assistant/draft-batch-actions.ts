"use server";

import type { BatchDraft } from "@/lib/assistant/draft-batch";
import { saveDraft, type BatchOutcome } from "@/lib/assistant/draft-save";
import { requireApproved } from "@/lib/auth/dal";

/** « Valider » on a draft of PO shown one at a time (DraftBatchCard). */
export async function saveDraftAsProposed(
  draft: BatchDraft,
): Promise<BatchOutcome> {
  await requireApproved();
  return saveDraft(draft);
}
