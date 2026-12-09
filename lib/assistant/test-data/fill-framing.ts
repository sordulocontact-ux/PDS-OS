import "server-only";

import {
  FAKE_BUDGET_CENTS,
  FAKE_CONSTRAINT,
  FAKE_FRAMING_TEXT,
  FAKE_FRAMING_TEXTS,
  FAKE_NEEDS,
  FAKE_SUCCESS_MEASURES,
  fakeTargetDate,
} from "@/lib/assistant/test-data/fake-framing";
import type { Step } from "@/lib/assistant/test-data/fill-master";
import { logged, type Supabase } from "@/lib/assistant/test-data/writes";
import type { Access } from "@/lib/auth/access";
import { assessFraming, type QuestionState } from "@/lib/framing/assess";
import {
  confirmLines,
  confirmedRow,
  type BriefRow,
} from "@/lib/framing/confirm";
import { QUESTIONS } from "@/lib/framing/dimensions";
import { legalPartyBoard } from "@/lib/framing/legal-parties";
import { decidePartyContract } from "@/lib/framing/actions/legal-parties";
import {
  loadFramingKnowledge,
  type FramingKnowledge,
} from "@/lib/framing/knowledge";
import { openFraming } from "@/lib/framing/open";
import { fr } from "@/lib/i18n/fr";
import type { ProjectDetail } from "@/lib/projects/types";

/**
 * Fills the Cadrage intelligent of a project with fake answers
 * (docs/ASSISTANT.md § 3 ter): opened if needed, then every question not
 * known yet is answered. What is already proposed (a call, the project
 * sheet, the titles) is confirmed with its source, the rest gets a value
 * written by code. A known or set-aside question is left alone. Same tables
 * as the screen, with the user's session: owner only, refused by RLS once
 * the Brief is with the validator.
 */

const manual = (value: unknown): BriefRow => ({
  value,
  status: "confirmed",
  source_type: "manual",
});

/** The fake value of a text, date or amount question with no proposal. */
function fakeValue(q: QuestionState, k: FramingKnowledge): unknown {
  switch (QUESTIONS[q.key].kind) {
    case "date":
      return k.project.dueDate ?? fakeTargetDate();
    case "money":
      return k.project.budgetCents ?? FAKE_BUDGET_CENTS;
    default:
      // A measurable criterion is stored as the form stores it.
      return "shape" in QUESTIONS[q.key] &&
        (QUESTIONS[q.key] as { shape?: string }).shape === "measure"
        ? { measures: FAKE_SUCCESS_MEASURES }
        : (FAKE_FRAMING_TEXTS[q.key] ?? FAKE_FRAMING_TEXT);
  }
}

async function fillQuestion(
  supabase: Supabase,
  organizationId: string,
  q: QuestionState,
  k: FramingKnowledge,
): Promise<boolean> {
  const projectId = k.project.id;
  const kind = QUESTIONS[q.key].kind;
  const brief = (row: BriefRow) =>
    supabase.from("field_values").insert({
      organization_id: organizationId,
      project_id: projectId,
      deliverable: "brief",
      field_key: q.key,
      ...row,
      value: row.value as never,
    });

  if (kind === "text" || kind === "date" || kind === "money") {
    const row =
      (q.status === "to_confirm" && confirmedRow(q, k)) ||
      manual(fakeValue(q, k));
    return logged(await brief(row), `framing ${q.key}`);
  }
  // Legal parties (PROJ-BUG-03; PDS MIC 3, 02): an artist's contract of
  // the nature PO proposes (else « Autre accord », to qualify with the
  // Juridique), as the Juridique's decision; anyone else « À vérifier »,
  // the one status that asserts nothing; never confirmed in bulk.
  if (kind === "parties" && q.status === "to_confirm") {
    const lines = legalPartyBoard(k).lines.filter((l) => !l.settled);
    for (const l of lines.filter((x) => x.kind === "artist"))
      await decidePartyContract(projectId, {
        key: l.key,
        decision: "agreement",
        nature: l.proposed ?? "other",
        reason: null,
      });
    const undecided = lines.filter(
      (l) => l.kind !== "artist" && !l.automatic && !l.decision,
    );
    if (undecided.length === 0) return true;
    return logged(
      await supabase.from("framing_legal_parties").insert(
        undecided.map((l) => ({
          organization_id: organizationId,
          project_id: projectId,
          party_key: l.key,
          name: l.name,
          contact_id: l.contactId,
          roles: l.roles,
          document_status: "to_verify",
        })),
      ),
      "framing legal parties",
    );
  }
  if (q.status === "to_confirm")
    return logged(
      await confirmLines(supabase, projectId, q.key),
      `framing ${q.key}`,
    );

  const line = { organization_id: organizationId, project_id: projectId };
  switch (kind) {
    case "needs":
      return logged(
        await supabase.from("needs").insert(
          FAKE_NEEDS.map((need) => ({
            ...line,
            label: fr.framing.needs.presets[need.preset],
            family: need.family,
          })),
        ),
        "framing needs",
      );
    case "deadlines":
      return logged(
        await supabase.from("framing_deadlines").insert({
          ...line,
          kind: "release",
          label: null,
          due_date: k.project.dueDate ?? fakeTargetDate(),
        }),
        "framing deadlines",
      );
    case "constraints":
      return logged(
        await supabase
          .from("framing_constraints")
          .insert({ ...line, ...FAKE_CONSTRAINT }),
        "framing constraints",
      );
    default:
      // Team and rights: « Rien à signaler ».
      return logged(await brief(manual({ none: true })), `framing ${q.key}`);
  }
}

export async function fillFraming(
  supabase: Supabase,
  access: Access,
  project: ProjectDetail,
): Promise<Step> {
  if (!(await openFraming(supabase, project))) return false;
  const knowledge = await loadFramingKnowledge(project.id, access);
  if (!knowledge) return false;
  const open = assessFraming(knowledge)
    .dimensions.flatMap((d) => d.questions)
    .filter((q) => q.status !== "known" && !q.dismissed);
  if (!open.length) return null;
  // In order: the target date is written before the deadlines that use it.
  for (const q of open)
    if (!(await fillQuestion(supabase, access.organizationId!, q, knowledge)))
      return false;
  return true;
}
