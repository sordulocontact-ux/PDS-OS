import "server-only";

import { trackedCache } from "@/lib/projects/live-deps";
import { countedTitlesProject } from "@/lib/projects/counted-titles";

import type { Access } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { personName, type ProjectDetail } from "@/lib/projects/types";
import type { JourneyPrereq, JourneyStep } from "@/lib/ui/journey";
import { byProjectVersion } from "@/lib/projects/version-cache";
import { createClient } from "@/lib/supabase/server";
import { allInOrder } from "@/lib/utils/parallel";

import { masterJourney as masterJourneyText } from "@/lib/i18n/fr/master-journey";

import { masterStepHref } from "@/lib/ui/master-steps";

import {
  journeyTitleStatus,
  linkPrereqs,
  masterJourneySteps,
  masterTitleName,
  mixesToValidate,
  roundStarted,
  startsOf,
  titleSourceHref,
  vocalsWaitedFor,
} from "./journey";
import {
  loadMasterJourneyFacts,
  type MasterJourneyFacts,
} from "./journey-facts";

/**
 * What every page of the Master shares, read once per request: access, the
 * project, the facts of the round and the journey for the person looking.
 * Read by whoever sees the project (RLS decides the rows).
 */
export const masterJourneyContext = trackedCache(
  // « -2 »: the Brief opens directly, no « Démarrer le Brief » (05/12/2026).
  byProjectVersion("master-context-2", async (projectId: string) => {
    const [access, launched] = await allInOrder([
      requireApproved(),
      requireLaunchedProject(projectId),
    ]);
    // A collective's abandoned titles leave the Master's counts (lot 9).
    const project = countedTitlesProject(launched);
    const facts = await loadMasterJourneyFacts(project);
    const viewerName =
      personName(access.firstName ?? "", access.lastName ?? "") || null;
    const steps = linkPrereqs(
      await journeyOf(projectId, access, project, facts),
    );
    return { access, project, facts, steps, viewerName };
  }),
);

/** The journey for the person looking, from the facts given, its locked
 * steps not linked yet (linkPrereqs). */
async function journeyOf(
  projectId: string,
  access: Access,
  project: ProjectDetail,
  facts: MasterJourneyFacts,
) {
  // Who pays an invoice, read only when one waits for it.
  const direction =
    facts.invoices.some((i) => i.receivedAt && !i.paidOn) ||
    facts.messages.some((m) => m.status === "escalated")
      ? await loadDirectionPerson()
      : null;
  const framing = project.stages.find((s) => s.key === "framing");
  return masterJourneySteps({
    projectId,
    facts,
    viewerId: access.personId,
    owner: project.ownerPersonId
      ? { personId: project.ownerPersonId, name: project.ownerName ?? "—" }
      : null,
    framingValidatedAt:
      framing?.state === "validated" ? (framing.stateChangedAt ?? null) : null,
    now: new Date(),
    direction,
  });
}

/** A collective's facts for one title (its master): its audio and
 * sources, its versions, what was received for it, its file requests. The
 * Brief, the transmissions, questions and rates stay the project's (one
 * Brief, one engineer per round). The engineers' messages and the invoices
 * are gestures of the whole project: left out of a title's journey, they
 * are said once, by the project's (Travail), not on every title's line and
 * page (audit du 28/11/2026). */
export function titleFacts(
  facts: MasterJourneyFacts,
  masterId: string,
): MasterJourneyFacts {
  return {
    ...facts,
    titles: facts.titles.filter((t) => t.id === masterId),
    versions: facts.versions.filter((v) => v.masterId === masterId),
    received: facts.received.filter((r) => r.masterId === masterId),
    fileRequests: facts.fileRequests.filter((r) => r.masterId === masterId),
    fileRequestLog: facts.fileRequestLog.filter((r) => r.masterId === masterId),
    starts: startsOf(facts).filter((s) => s.masterId === masterId),
    messages: [],
    invoices: [],
  };
}

/**
 * A Master of several titles, one title at a time (Maël 23/11/2026, « 1 par
 * son », lot 8; any project of several titles since 29/11/2026): the
 * journey of that title alone, its steps' states read from its own facts
 * (titleFacts), for the spine and the head of its pages. Every lock names
 * what it waits for and links to it (linkPrereqs, with the title kept).
 */
export const masterTitleJourney = trackedCache(
  async (projectId: string, masterId: string) => {
    const { access, project, facts, steps } =
      await masterJourneyContext(projectId);
    const own = await journeyOf(
      projectId,
      access,
      project,
      titleFacts(facts, masterId),
    );
    const title = facts.titles.find((x) => x.id === masterId);
    const status = title ? journeyTitleStatus(facts, title) : null;
    // Its source confirmed, a working version too: anticipating with it
    // opens the Mixage, only the mix final's validation waits for the
    // vocals (décision du 29/11/2026); a master final received is past it.
    const sourced =
      status?.source === "confirmed" || status?.source === "received";
    // A master final received from outside: its Brief was done elsewhere
    // too, never the project's.
    const received = status?.source === "received";
    const shared = steps.find((s) => s.key === "brief");
    const others = titlesWithoutSource(facts).filter((x) => x.id !== masterId);
    const t = masterJourneyText;
    const names = (list: { title: string }[]) =>
      list.map((x) => `« ${x.title} »`).join(", ");
    // The package leaves for every title at once (lib/master-workflow/
    // transmission.ts): until it has left, a title's round waits for what
    // the others lack too, each named with its shortcut (Sacha 29/11/2026:
    // « ça me dit que je suis bloqué, mais ne me donne pas de raccourci »).
    const mixWaits = (): JourneyPrereq[] => {
      const started = roundStarted(facts, "mix");
      // This title's own source (a title added after the Brief), and the
      // other titles' while the package has not left.
      const sources = [
        ...(!sourced && title
          ? [
              {
                id: title.id,
                title: masterTitleName(title),
                missing: status?.source === "missing",
              },
            ]
          : []),
        ...(started ? [] : others),
      ];
      // The final vocals another title waits for: the sending is refused
      // for the whole project until they arrive (its own: « Arrivée des
      // voix définitives », its journey's).
      const vocals = started
        ? []
        : vocalsWaitedFor(facts).filter((x) => x.id !== masterId);
      return [
        ...(sources.length > 0
          ? [
              {
                key: "sources",
                label: t.prereq.othersSource(
                  names(sources),
                  sources.length > 1,
                ),
                done: false,
                links: sources.map((x) => ({
                  label: t.prereq.sourceLink(x.title, x.missing),
                  href: titleSourceHref(projectId, x.id),
                })),
              },
            ]
          : []),
        ...(vocals.length > 0
          ? [
              {
                key: "others-vocals",
                label: t.prereq.othersVocals(
                  names(vocals.map((x) => ({ title: masterTitleName(x) }))),
                ),
                done: false,
                links: vocals.map((x) => ({
                  label: t.prereq.vocalsLink(masterTitleName(x)),
                  href: titleSourceHref(projectId, x.id),
                })),
              },
            ]
          : []),
      ];
    };
    // The mastering's package holds every title's mix final: an open
    // Mastering of this title waits for the others' (audit du 29/11/2026:
    // « Transmettre au mastering » while another mix was not validated).
    const masteringWaits = (): JourneyPrereq[] => {
      if (roundStarted(facts, "mastering")) return [];
      const mixes = mixesToValidate(facts).filter((x) => x.id !== masterId);
      return mixes.length > 0
        ? [
            {
              key: "others-mix",
              label: t.prereq.othersMix(
                names(mixes.map((x) => ({ title: masterTitleName(x) }))),
                mixes.length > 1,
              ),
              done: false,
              links: mixes.map((x) => ({
                label: t.prereq.mixLink(masterTitleName(x)),
                href: `${masterStepHref(projectId, "mix")}?titre=${x.id}`,
              })),
            },
          ]
        : [];
    };
    const changed = own.map((step) => {
      // One Brief for the project (décision 4): the same step on every
      // title, never open on one and locked on another (audit du 28/11).
      if (step.key === "brief" && !received && shared) return shared;
      if (step.status === "done") return step;
      const waits =
        step.key === "mix" && shared?.status === "done"
          ? mixWaits()
          : step.key === "mastering" && step.status !== "blocked"
            ? masteringWaits()
            : [];
      if (waits.length === 0) return step;
      return {
        ...step,
        status: "blocked" as const,
        actor: null,
        external: [...(step.external ?? []), ...waits],
      };
    });
    return linkPrereqs(changed, masterId);
  },
);

/** Each title's journey, in the Master's order, for a Master of several
 * titles; null for a single title. */
export const masterTitleJourneys = trackedCache(async (projectId: string) => {
  const { facts } = await masterJourneyContext(projectId);
  if (facts.titles.length < 2) return null;
  return Promise.all(
    facts.titles.map(async (title) => ({
      masterId: title.id,
      label: masterTitleName(title),
      steps: await masterTitleJourney(projectId, title.id),
    })),
  );
});

export type MasterTitleJourneys = NonNullable<
  Awaited<ReturnType<typeof masterTitleJourneys>>
>;

/**
 * The title an action of the project's Master is made on (Travail, the
 * home, « Maintenant »: audit du 29/11/2026, « Transmettre au mixeur »
 * opened a title still locked): among the titles whose own step has the
 * same person act (the viewer, or someone else), the one the action names
 * (« Valider le Mix V1 de « Dernier tram » »), else the first. The Brief
 * is the project's, never a title's; null: no title has it.
 */
export function actionTitle(
  step: JourneyStep,
  titles: MasterTitleJourneys,
): string | null {
  if (step.key === "brief" || !step.actor) return null;
  const { viewer, todo } = step.actor;
  const acting = titles.filter((title) =>
    title.steps.some(
      (s) => s.key === step.key && s.actor && s.actor.viewer === viewer,
    ),
  );
  return (
    (acting.find((title) => todo.includes(`« ${title.label} »`)) ?? acting[0])
      ?.masterId ?? null
  );
}

type Unsourced = { id: string; title: string; missing: boolean };

/** The titles in the Master's flow still without a confirmed source (none,
 * a mix validated or a master final received: past it), `missing` when
 * there is no file to confirm yet. */
function titlesWithoutSource(facts: MasterJourneyFacts): Unsourced[] {
  return facts.titles.flatMap((title) => {
    const { source } = journeyTitleStatus(facts, title);
    return source === "missing" || source === "to_confirm"
      ? [
          {
            id: title.id,
            title: masterTitleName(title),
            missing: source === "missing",
          },
        ]
      : [];
  });
}

/** The direction (permission `validate`), who pays and arbitrates: the
 * first one (list_direction_people; a member reads only their own
 * membership). */
export const loadDirectionPerson = trackedCache(async () => {
  const access = await requireApproved();
  if (!access.organizationId) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_direction_people", {
    p_organization_id: access.organizationId,
  });
  if (error) console.error("loadDirectionPerson:", error.message);
  const first = data?.[0];
  return first
    ? {
        personId: first.person_id,
        name: personName(first.first_name, first.last_name),
      }
    : null;
});
