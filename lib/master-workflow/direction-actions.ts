"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { masterWorkflow } from "@/lib/i18n/fr/master-workflow";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

const t = masterBrief.answer;
const q = masterWorkflow.questions.errors;

const text = z
  .string()
  .trim()
  .max(2000)
  .transform((v) => v || null);

const input = z.object({
  projectId: z.uuid(),
  questionId: z.uuid(),
  direction: text,
  references: text,
  constraints: text,
});

/**
 * The creative direction writes Direction, Références and Contraintes in
 * the Brief's cards (audit Master du 04/12/2026, lot 4, « Dans les
 * cartes »): straight into the Brief, the question answered and applied at
 * once (answer_master_direction). No model reads it; the owner reads it on
 * the cards and records the Brief.
 */
export async function answerDirectionInCards(
  values: z.input<typeof input>,
): Promise<WriteResult> {
  await requireApproved();
  const parsed = input.safeParse(values);
  if (!parsed.success) return { ok: false, error: t.tooLong };
  const v = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("answer_master_direction", {
    p_question_id: v.questionId,
    p_direction: v.direction,
    p_references: v.references,
    p_constraints: v.constraints,
  });
  if (error) {
    console.error("answerDirectionInCards:", error.code, error.message);
    const m = error.message;
    return {
      ok: false,
      error:
        error.code === "42501"
          ? q.notYours
          : m.includes("empty_answer")
            ? t.empty
            : m.includes("already_answered")
              ? q.already
              : m.includes("brief_recorded")
                ? t.recorded
                : m.includes("too_long")
                  ? t.tooLong
                  : t.failed,
    };
  }
  revalidatePath(routes.projectMasterStep(v.projectId, "brief"));
  revalidatePath(routes.projectWork(v.projectId));
  return { ok: true };
}
