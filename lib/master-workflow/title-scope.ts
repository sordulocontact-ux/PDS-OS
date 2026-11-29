import "server-only";

import { redirect } from "next/navigation";

import { masterJourney } from "@/lib/i18n/fr/master-journey";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import { titleTracks } from "@/lib/i18n/fr/title-tracks";
import { workflowStatus } from "@/lib/i18n/fr/workflow-status";
import { routes } from "@/lib/auth/redirects";
import {
  masterJourneyContext,
  masterTitleJourney,
} from "@/lib/master-workflow/journey-context";
import { journeyTitleStatus } from "@/lib/master-workflow/journey";
import {
  sourceStateLabel,
  sourceTone,
  type TitleAudioStatus,
} from "@/lib/master-workflow/title-audio";
import type { JourneyFileRequest } from "@/lib/master-workflow/journey-facts";
import { journeyStand } from "@/lib/overview/cards";
import { titleMasterState } from "@/lib/projects/title-board-rules";
import {
  masterNameOf,
  projectTitleLabel,
  titleGuestNames,
} from "@/lib/projects/title-rules";
import { loadProjectTitles } from "@/lib/projects/titles";
import { createClient } from "@/lib/supabase/server";
import { OPEN_STATUSES, type JourneyStep } from "@/lib/ui/journey";
import type { MasterStepKey } from "@/lib/ui/master-steps";
import type { CrumbOption } from "@/lib/ui/module-frame";
import type { Tone } from "@/lib/ui/state-tones";
import { masterStepHref } from "@/lib/ui/master-steps";
import { trackedCache } from "@/lib/projects/live-deps";

const fr = { masterJourney, masterReceived, titleTracks, workflowStatus };

/** A title of a Master of several titles, as its switcher lists it. */
export type MasterTitleChoice = {
  masterId: string;
  // Its title in the project (project_titles.id), stable; a project of its
  // own has none: its master's id.
  titleId: string;
  // Its name in the project (« Titre de Jay (à nommer) », never a provisional
  // name of the Catalogue, lot 7).
  label: string;
  // The step it stands at (its journey's: the viewer's action, else the
  // first open step); null once its journey is done.
  state: string | null;
  done: boolean;
  // Its state, the words and tone of the list of the titles (« À vous »,
  // « En cours », « Terminé »): one state per title, the same in the list,
  // the switcher and the Brief (audit du 29/11/2026).
  dot: { tone: Tone; label: string };
  // Where its Source stands, from its journey's Source step (the Brief's
  // list of titles).
  source: { tone: Tone; label: string };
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

/** The titles of a Master of several titles and the one the page shows. */
export type MasterTitleScope = {
  // A collective: its titles are the project's (« Titres »); any other
  // project's are its masters.
  collective: boolean;
  choices: MasterTitleChoice[];
  active: MasterTitleChoice;
  // Its live titles still without any audio (no master yet, « Titre de Jay
  // (à nommer) »): out of the switcher, counted as waiting for their source.
  withoutAudio: Array<{ titleId: string; label: string }>;
};

/**
 * The Master is worked one title at a time (principle 1, lot 8): a
 * collective's, and since 29/11/2026 any Master of several titles (audit:
 * « on ne sait pas c'est quel son »). The titles that have a master, in the
 * project's order (an abandoned title is out of the Master, lot 9: its
 * history is kept, its reactivation brings it back), and the active one:
 * the URL's (`?titre=`), else the first with something to do on the step
 * (the viewer's gesture, a version to decide, the step open, a title not
 * done; the Source keeps its own rule, pickSourceTitle). Null for a project
 * of a single title: no switcher, nothing filtered.
 */
export const loadMasterTitleScope = trackedCache(
  async (
    projectId: string,
    step: MasterStepKey,
    titre: string | null,
  ): Promise<MasterTitleScope | null> => {
    const { project, facts } = await masterJourneyContext(projectId);
    if (!project.collective && facts.titles.length < 2) return null;
    const supabase = await createClient();
    const [titles, audio] = await Promise.all([
      project.collective ? loadProjectTitles(projectId) : [],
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
    // A collective's titles as the project names them; any other project's
    // masters by their name.
    const rows = project.collective
      ? titles.flatMap((title) =>
          title.master && title.status !== "abandoned"
            ? [
                {
                  masterId: title.master.id,
                  titleId: title.id,
                  label: projectTitleLabel({
                    position: title.position,
                    workingTitle: title.workingTitle,
                    masterTitle: masterNameOf(title.master),
                    artists: titleGuestNames(title.participations),
                  }),
                },
              ]
            : [],
        )
      : facts.titles.map((title) => ({
          masterId: title.id,
          titleId: title.id,
          label: title.title,
        }));
    const journeys = new Map<string, JourneyStep[]>();
    const choices: MasterTitleChoice[] = await Promise.all(
      rows.map(async (row) => {
        const versions = facts.versions.flatMap((v) =>
          v.masterId === row.masterId && v.decision !== "reopened"
            ? [{ stage: v.stage, number: v.number, decision: v.decision }]
            : [],
        );
        const state = titleMasterState({
          hasMaster: true,
          finalInCatalogue: finalInCatalogue.has(row.masterId),
          versions,
        });
        const factTitle = facts.titles.find((t) => t.id === row.masterId);
        const sourced = (factTitle?.sources.length ?? 0) > 0;
        const waiting = waitingOf(state, sourced);
        const status = factTitle ? journeyTitleStatus(facts, factTitle) : null;
        // Its own journey says where it stands (masterTitleJourney): the
        // same step and state as its row in the list of the titles.
        const steps = await masterTitleJourney(projectId, row.masterId);
        journeys.set(row.masterId, steps);
        const stand = journeyStand(steps);
        return {
          ...row,
          state: stand.done ? null : (stand.step?.title ?? null),
          done: stand.done,
          dot: standDot(stand),
          source: sourceDot(status, steps),
          pending: state.kind === "round" && state.decision === "pending",
          waiting,
          request:
            waiting?.kind === "source"
              ? (facts.fileRequests.find((r) => r.masterId === row.masterId) ??
                null)
              : null,
        };
      }),
    );
    if (choices.length === 0) return null;
    // A title named that is not in the Master (abandoned since, or named by
    // its project title): its entry resolves it or lists the titles, never
    // another title shown in its place.
    if (titre && !choices.some((choice) => choice.masterId === titre))
      redirect(`${routes.projectMaster(projectId)}?titre=${titre}`);
    // Without a title in the address, the one this step has something to
    // do on: the viewer's gesture first, then a version to decide, then
    // the step open, never a title locked or done there while another
    // waits (audit du 29/11/2026: « Transmettre au mixeur » opened a
    // locked title).
    const round = step === "mix" || step === "mastering";
    const here = (choice: MasterTitleChoice) =>
      journeys.get(choice.masterId)?.find((s) => s.key === step);
    const active =
      choices.find((choice) => choice.masterId === titre) ??
      choices.find((choice) => here(choice)?.actor?.viewer) ??
      (round ? choices.find((choice) => choice.pending) : undefined) ??
      choices.find((choice) => {
        const status = here(choice)?.status;
        return status !== undefined && OPEN_STATUSES.includes(status);
      }) ??
      choices.find((choice) => !choice.done) ??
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
    return { collective: project.collective, choices, active, withoutAudio };
  },
);

/** A title's state as its row says it: « À vous » when the viewer acts on
 * it, « Terminé », else « En cours » (WorkflowStateBadge's words). */
function standDot(stand: ReturnType<typeof journeyStand>): {
  tone: Tone;
  label: string;
} {
  if (stand.done)
    return { tone: "success", label: fr.workflowStatus.statuses.done };
  if (stand.mine) return { tone: "action", label: fr.titleTracks.list.mine };
  return { tone: "info", label: fr.workflowStatus.statuses.in_progress };
}

/** A title's Source as its journey's Source step says it: confirmed only
 * once the step is done (its final vocals awaited: « Voix attendues »). */
function sourceDot(
  status: TitleAudioStatus | null,
  steps: JourneyStep[],
): { tone: Tone; label: string } {
  if (!status)
    return { tone: "neutral", label: fr.masterReceived.state.missing };
  // A master final received: its Source was done outside; checking it is
  // the Master final's, never an alert of the Source (audit du 29/11/2026).
  if (status.source === "received")
    return { tone: "neutral", label: fr.masterJourney.summary.external };
  const done = steps.find((s) => s.key === "source")?.status === "done";
  if (!done && status.source === "confirmed")
    return { tone: "warning", label: fr.masterJourney.vocalsAwaited };
  return { tone: sourceTone(status), label: sourceStateLabel(status) };
}

/** The trail's segment of the active title (Master ▸ titre ▸ étape): a
 * collective's name opens the title's page (« Titres », Maël 25/11/2026),
 * its siblings to switch to on the same step, each with its step and state
 * (the list's); none when there is one title. */
export function titleCrumb(
  projectId: string,
  step: MasterStepKey,
  scope: MasterTitleScope,
): { label: string; href?: string; options?: CrumbOption[] } {
  const crumb = {
    label: scope.active.label,
    ...(scope.collective && {
      href: routes.projectTrack(projectId, scope.active.titleId),
    }),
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
