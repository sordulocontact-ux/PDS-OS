"use server";

import { z } from "zod";

import { COVERAGE_TYPES } from "@/lib/activations/model";
import {
  activationDone,
  activationFailure,
  invalid,
  textOrNull,
} from "@/lib/activations/result";
import { requireApproved } from "@/lib/auth/dal";
import { activationPress } from "@/lib/i18n/fr/activation-press";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

const t = activationPress.coverage;

const schema = z.object({
  projectId: z.uuid(),
  activationId: z.uuid(),
  targetId: z.uuid(),
  type: z.enum(COVERAGE_TYPES),
  on: z.iso.date(),
  url: z.union([z.url({ protocol: /^https?$/ }).max(2000), z.literal("")]),
});

/**
 * « Ajouter une retombée » (Sacha, 07/12/2026): a publication obtained by
 * the campaign — the media contacted (its target), its type, its date, its
 * link if any. Declared, it waits for « Vérifier » (activation_evidence,
 * kind coverage; the closure still needs one: MKT-ACT-001).
 */
export async function declareCoverage(
  input: z.input<typeof schema>,
): Promise<WriteResult> {
  const access = await requireApproved();
  const parsed = schema.safeParse(input);
  if (!parsed.success)
    return invalid(input.url && !z.url().safeParse(input.url).success ? t.urlInvalid : t.missing);
  const v = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from("activation_evidence").insert({
    activation_id: v.activationId,
    target_id: v.targetId,
    kind: "coverage",
    coverage_type: v.type,
    declared_on: v.on,
    url: textOrNull(v.url),
    declared_source: "internal",
    // Overwritten from the activation by the database.
    organization_id: access.organizationId ?? "",
    project_id: v.projectId,
  });
  return error ? activationFailure(error) : activationDone(v.projectId);
}
