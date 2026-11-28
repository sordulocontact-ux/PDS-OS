import "server-only";

import { redirect } from "next/navigation";

import { masterReceived } from "@/lib/i18n/fr/master-received";
import { routes } from "@/lib/auth/redirects";
import {
  masterJourneyContext,
  masterTitleJourney,
} from "@/lib/master-workflow/journey-context";
import { journeyTitleStatus } from "@/lib/master-workflow/journey";
import {
  sourceStateLabel,
  sourceTone,
} from "@/lib/master-workflow/title-audio";
import type { JourneyFileRequest } from "@/lib/master-workflow/journey-facts";
import {
  titleMasterLabel,
  titleMasterState,
} from "@/lib/projects/title-board-rules";
import {
  masterNameOf,
  projectTitleLabel,
  titleGuestNames,
} from "@/lib/projects/title-rules";
import { loadProjectTitles } from "@/lib/projects/titles";
import { createClient } from "@/lib/supabase/server";
import type { MasterStepKey } from "@/lib/ui/master-steps";
import type { CrumbOption } from "@/lib/ui/module-frame";
import type { Tone } from "@/lib/ui/state-tones";
import { masterStepHref } from "@/lib/ui/master-steps";
import { trackedCache } from "@/lib/projects/live-deps";

/** A title of a collective's Master, as its switcher lists it. */
export type MasterTitleChoice = {
  masterId: string;
  // Its title in the project (project_titles.id), stable.
  titleId: string;
  // Its name in the project (« Titre de Jay (à nommer) », never a provisional
  // name of the Catalogue, lot 7).
  label: string;
  // Where it stands in the Master (« Mix V2 à valider »); null: nothing yet.
  state: string | null;
  done: boolean;
  // Where its Source stands, the dot of the Source's title list.
  dot: { tone: Tone; label: string };
  // A version of it waits for a decision.
  pending: boolean;
  // What it waits for, for the Master's overview (lot 9): its source, a
  // mix, a mastering (from the engineer), or a validation (of the round in
  // `round`); null when it has its Master final.
  waiting: { kind: MasterTitleWaiting; round: "mix" | "mastering" } | null;
  // Its files asked of a member of the team (lot 9 bis), while it waits for
  // its source: the open line.
  request: JourneyFileRequest | null;
};

export const MASTER_TITLE_WAITINGS = [
  "source",
  "mix",
  "mastering",
  "validation",
] as const;
export type MasterTitleWaiting = (typeof MASTER_TITLE_WAITINGS)[number];

/** The titles of a collective's Master and the one the page shows. */
export type MasterTitleScope = {
  choices: MasterTitleChoice[];
  active: MasterTitleChoice;
  // Its live titles still without any audio (no master yet, « Titre de Jay
  // (à nommer) »): out of the switcher, counted as waiting for their source.
  withoutAudio: Array<{ titleId: string; label: string }>;
};

/**
 * Projet collectif, lot 8: the Master of a collective is worked one title
 * at a time (principle 1). The titles that have a master, in the project's
 * order (an abandoned title is out of the Master, lot 9: its history is
 * kept, its reactivation brings it back), and the
 * active one: the URL's (`?titre=`), else the step's own default (the first
 * with a version waiting for a decision on a round, the first live one
 * otherwise; the Source keeps its own rule, pickSourceTitle). Null for any
 * other project: no switcher, nothing filtered.
 */
export const loadMasterTitleScope = trackedCache(
  async (
    projectId: string,
    step: MasterStepKey,
    titre: string | null,
  ): Promise<MasterTitleScope | null> => {
    const { project, facts } = await masterJourneyContext(projectId);
    if (!project.collective) return null;
    const supabase = await createClient();
    const [titles, audio] = await Promise.all([
      loadProjectTitles(projectId),
      supabase
        .from("project_masters")
        .select(
          "master:masters!project_masters_master_same_org(id, audio_state)",
        )
        .eq("project_id", projectId),
    ]);
    if (audio.error)
      console.error("loadMasterTitleScope:", audio.error.message);
    const finalInCatalogue = new Set(
      (audio.data ?? []).flatMap((row) =>
        row.master?.audio_state === "final_master" ? [row.master.id] : [],
      ),
    );
    const choices: MasterTitleChoice[] = titles.flatMap((title) => {
      if (!title.master || title.status === "abandoned") return [];
      const versions = facts.versions.flatMap((v) =>
        v.masterId === title.master!.id && v.decision !== "reopened"
          ? [{ stage: v.stage, number: v.number, decision: v.decision }]
          : [],
      );
      const state = titleMasterState({
        hasMaster: true,
        finalInCatalogue: finalInCatalogue.has(title.master.id),
        versions,
      });
      const sourced = facts.titles.some(
        (t) => t.id === title.master!.id && t.sources.length > 0,
      );
      const waiting = waitingOf(state, sourced);
      const factTitle = facts.titles.find((t) => t.id === title.master!.id);
      const audio = factTitle ? journeyTitleStatus(facts, factTitle) : null;
      return [
        {
          masterId: title.master.id,
          titleId: title.id,
          label: projectTitleLabel({
            position: title.position,
            workingTitle: title.workingTitle,
            masterTitle: masterNameOf(title.master),
            artists: titleGuestNames(title.participations),
          }),
          dot: audio
            ? { tone: sourceTone(audio), label: sourceStateLabel(audio) }
            : { tone: "neutral", label: masterReceived.state.missing },
          state: titleMasterLabel(state),
          done: state.kind === "final",
          pending: state.kind === "round" && state.decision === "pending",
          waiting,
          request:
            waiting?.kind === "source"
              ? (facts.fileRequests.find(
                  (r) => r.masterId === title.master!.id,
                ) ?? null)
              : null,
        },
      ];
    });
    // Checked when its own journey is done (deliverables included), not
    // as soon as a mastering is validated (audit du 28/11/2026).
    const finished = await Promise.all(
      choices.map(async (choice) =>
        (await masterTitleJourney(projectId, choice.masterId)).every(
          (step) => step.status === "done",
        ),
      ),
    );
    choices.forEach((choice, i) => {
      choice.done = finished[i];
    });
    if (choices.length === 0) return null;
    // A title named that is not in the Master (abandoned since, or named by
    // its project title): its entry resolves it or lists the titles, never
    // another title shown in its place.
    if (titre && !choices.some((choice) => choice.masterId === titre))
      redirect(`${routes.projectMaster(projectId)}?titre=${titre}`);
    const round = step === "mix" || step === "mastering";
    const active =
      choices.find((choice) => choice.masterId === titre) ??
      (round ? choices.find((choice) => choice.pending) : undefined) ??
      choices[0];
    const withoutAudio = titles.flatMap((title) =>
      title.master || title.status === "abandoned"
        ? []
        : [
            {
              titleId: title.id,
              label: projectTitleLabel({
                position: title.position,
                workingTitle: title.workingTitle,
                masterTitle: null,
                artists: titleGuestNames(title.participations),
              }),
            },
          ],
    );
    return { choices, active, withoutAudio };
  },
);

/** The trail's segment of the active title (Master ▸ titre ▸ étape): its
 * name opens the title's page (« Titres », Maël 25/11/2026), its siblings
 * to switch to on the same step; none when there is one title. */
export function titleCrumb(
  projectId: string,
  step: MasterStepKey,
  scope: MasterTitleScope,
): { label: string; href: string; options?: CrumbOption[] } {
  const crumb = {
    label: scope.active.label,
    href: routes.projectTrack(projectId, scope.active.titleId),
  };
  if (scope.choices.length < 2) return crumb;
  const href = masterStepHref(projectId, step);
  return {
    ...crumb,
    options: scope.choices.map((choice) => ({
      key: choice.masterId,
      label: choice.label,
      href: `${href}?titre=${choice.masterId}`,
      detail: choice.state ?? undefined,
      current: choice.masterId === scope.active.masterId,
      done: choice.done,
      dot: choice.dot,
    })),
  };
}

/** What a title waits for in the Master, from its state and whether its
 * source is confirmed. */
function waitingOf(
  state: ReturnType<typeof titleMasterState>,
  sourced: boolean,
): MasterTitleChoice["waiting"] {
  switch (state.kind) {
    case "none":
    case "final":
      return null;
    case "todo":
      return sourced
        ? { kind: "mix", round: "mix" }
        : { kind: "source", round: "mix" };
    case "mixed":
      return { kind: "mastering", round: "mastering" };
    case "round":
      return state.decision === "pending"
        ? { kind: "validation", round: state.round }
        : { kind: state.round, round: state.round };
  }
}
