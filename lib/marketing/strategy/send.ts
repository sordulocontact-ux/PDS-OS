"use server";

import { fr } from "@/lib/i18n/fr";
import { withOutcome } from "@/lib/journey/outcome";
import { schedulePendingPushes } from "@/lib/notifications/push";
import { strategyStepData } from "@/lib/strategy/step-data";
import { dbWrite } from "@/lib/strategy/write";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

import { ownedProject, writeDone } from "./action-rows";
import { saveBriefAction } from "./actions";
import { loadBriefData } from "./brief-data";

const t = fr.marketingStrategy;
const invalid = { ok: false as const, error: fr.framing.errors.invalid_input };

/**
 * « Envoyer à Claire Morel » / « Renvoyer »: refused while the positioning,
 * the public or any action is missing, or a proposal of PO is still to keep
 * or remove; the needs of the Cadrage still listed become actions (they
 * were confirmed there). The Brief as it stands is stored as the next
 * version and sent to the direction (create_strategy_document,
 * send_strategy_document).
 */
export async function sendMarketingBrief(
  projectId: string,
): Promise<WriteResult> {
  if (!(await ownedProject(projectId))) return invalid;
  const ctx = await strategyStepData(projectId);
  if (!ctx) return invalid;
  const brief = await loadBriefData(projectId, ctx);
  const missing = [
    !brief.positioning?.value && t.errors.positioning,
    !brief.audience.value && t.errors.audience,
    brief.rows.length === 0 && t.errors.actions,
  ].filter(Boolean);
  const proposals = brief.rows.filter((r) => r.ref.kind === "proposal").length;
  if (proposals > 0) missing.push(t.errors.proposals(proposals));
  if (missing.length > 0) return { ok: false, error: missing.join(" ") };
  const direction =
    ctx.validators.find((v) => v.role === "direction")?.name ?? t.direction;
  return withOutcome(projectId, ["marketing"], t.sent(direction), async () => {
    const supabase = await createClient();
    for (const r of brief.rows.filter((x) => x.ref.kind === "need")) {
      const res = await saveBriefAction(projectId, {
        ref: { kind: "need", id: r.ref.id },
        name: r.name,
        type: r.type,
        releaseId: r.releaseId,
        offsetDays: r.offsetDays,
        timing: r.timing,
        endOffsetDays: r.endOffsetDays,
        budgetCents: null,
      });
      if (!res.ok) return res;
    }
    await supabase
      .from("levers")
      .update({ state: "selected", review_status: "confirmed" })
      .eq("project_id", projectId)
      .eq("state", "to_decide");
    const content = {
      v: 2,
      releases: brief.releases,
      envelopeCents: brief.envelopeCents,
      objective: brief.objective,
      kpis: brief.kpis,
      priority: brief.priority,
      positioning: brief.positioning?.value ?? null,
      audience: brief.audience.value,
      actions: brief.rows.map((r) => ({
        name: r.name,
        titleName: r.titleName,
        family: r.family,
        type: r.type,
        releaseId: r.releaseId,
        offsetDays: r.offsetDays,
        timing: r.timing,
        endOffsetDays: r.endOffsetDays,
        date: r.date,
        budgetCents: r.budgetCents,
      })),
      restCents: brief.restCents,
    };
    const { data: documentId, error } = await supabase.rpc(
      "create_strategy_document",
      {
        p_project_id: projectId,
        p_kind: "brief",
        p_content: content,
      },
    );
    if (error || !documentId) return dbWrite(error);
    const sent = await supabase.rpc("send_strategy_document", {
      p_document_id: documentId,
      p_reviewers: [],
      p_note: "",
    });
    if (sent.error) return dbWrite(sent.error);
    await schedulePendingPushes();
    return writeDone(projectId);
  });
}
