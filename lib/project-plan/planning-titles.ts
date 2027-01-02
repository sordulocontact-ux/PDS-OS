import "server-only";

import {
  accordStageWords,
  contractStatePill,
} from "@/components/projects/titles/recap-facts";
import { projectPlanning } from "@/lib/i18n/fr/project-planning";
import type { Access } from "@/lib/auth/access";
import type { DealSchedule } from "@/lib/projects/deal-schedule";
import { isActiveParticipation } from "@/lib/projects/participation-rules";
import { loadTitleRecap } from "@/lib/projects/recap";
import { RECAP_FICHE_TONE } from "@/lib/projects/recap-rules";
import { soundStep } from "@/lib/projects/title-lines-steps-rules";
import { projectTitleLabel } from "@/lib/projects/title-rules";
import type { ProjectDetail } from "@/lib/projects/types";
import { dealStageToneOf } from "@/lib/ui/state-tones";

import { counted, type Milestone, type PlanningPerson } from "./milestones";

const t = projectPlanning;

/**
 * A collective's lines read from its titles, as « Titres » reads them
 * (loadTitleRecap, the viewer's RLS): the accords at S-3 and the contracts
 * signed at S-1 of its shoot, the masters validated at the Brief's date.
 * Who reads no deal or no Juridique gets none of them.
 */
export async function loadTitleMilestones(
  project: ProjectDetail,
  access: Access,
  schedule: DealSchedule | null,
  masterFinalDue: string | null,
  ficheDue: Promise<string | null>,
): Promise<Milestone[]> {
  const recap = await loadTitleRecap(project, access, { planCalls: false });
  const live = recap.titles.filter((title) => title.status !== "abandoned");
  const parts = live.flatMap((title) =>
    title.participations.filter((p) => isActiveParticipation(p.status)),
  );
  const accords: PlanningPerson[] = parts.flatMap((p) => {
    const accord = p.recap.accord;
    if (!accord) return [];
    const words = accordStageWords(accord, false);
    return [
      {
        name: p.artist.name,
        done:
          accord.agreementValidated ||
          accord.stage === "contracting" ||
          accord.stage === "signed",
        state:
          accord.stage && words
            ? {
                label: words,
                tone: dealStageToneOf({
                  stage: accord.stage,
                  agreementStatus: accord.agreementStatus,
                }),
              }
            : null,
      },
    ];
  });
  // Contracts and fiches count every guest still on a title, expected yet or
  // not, as the accords do; none for who reads no Juridique.
  const legal = parts.filter((p) => p.recap.contract);
  const contracts: PlanningPerson[] = legal.flatMap((p) => {
    const state = p.recap.contract?.state;
    if (!state || state.kind === "hidden") return [];
    const pill = contractStatePill(state, true);
    return [
      {
        name: p.artist.name,
        done: state.kind === "agreement" && state.state === "signed",
        state: pill
          ? { label: pill.words, tone: pill.tone }
          : { label: t.states.noAccord, tone: "neutral" },
      },
    ];
  });
  const fiches: PlanningPerson[] = legal.map((p) => {
    const state = p.recap.fiche?.state ?? "toSend";
    return {
      name: p.artist.name,
      done: state === "filled",
      state: {
        label:
          state === "filled"
            ? t.states.done
            : state === "waiting"
              ? t.states.waiting
              : t.states.todo,
        tone: RECAP_FICHE_TONE[state],
      },
    };
  });
  const masters: PlanningPerson[] = live.map((title) => {
    const step = soundStep(title.masterState, undefined);
    return {
      name: projectTitleLabel({
        position: title.position,
        workingTitle: title.workingTitle,
        masterTitle: title.master?.title ?? null,
      }),
      done: title.masterState.kind === "final",
      state: { label: step.label, tone: step.tone },
    };
  });
  return [
    counted(
      { line: "deals", kind: "accords", name: t.kinds.accords },
      schedule?.dealsDueOn ?? null,
      accords,
    ),
    counted(
      { line: "contracts", kind: "contracts", name: t.kinds.contracts },
      schedule?.contractsDueOn ?? null,
      contracts,
    ),
    counted(
      { line: "contracts", kind: "fiches", name: t.kinds.fiches },
      await ficheDue,
      fiches,
    ),
    counted(
      { line: "master", kind: "masterFinal", name: t.kinds.masterFinal },
      masterFinalDue,
      masters,
    ),
  ].flatMap((m) => m ?? []);
}
