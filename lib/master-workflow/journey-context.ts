import "server-only";

import { trackedCache } from "@/lib/projects/live-deps";
import { countedTitlesProject } from "@/lib/projects/counted-titles";

import type { Access } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { personName, type ProjectDetail } from "@/lib/projects/types";
import type { JourneyPrereq } from "@/lib/ui/journey";
import { masterStepHref } from "@/lib/ui/master-steps";
import { byProjectVersion } from "@/lib/projects/version-cache";
import { createClient } from "@/lib/supabase/server";
import { allInOrder } from "@/lib/utils/parallel";

import { masterJourney as masterJourneyText } from "@/lib/i18n/fr/master-journey";

import {
  journeyTitleStatus,
  liveTransmission,
  masterJourney,
  startsOf,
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
  byProjectVersion("master-context", async (projectId: string) => {
    const [access, launched] = await allInOrder([
      requireApproved(),
      requireLaunchedProject(projectId),
    ]);
    // A collective's abandoned titles leave the Master's counts (lot 9).
    const project = countedTitlesProject(launched);
    const facts = await loadMasterJourneyFacts(project);
    const viewerName =
      personName(access.firstName ?? "", access.lastName ?? "") || null;
    const steps = await journeyOf(projectId, access, project, facts);
    return { access, project, facts, steps, viewerName };
  }),
);

/** The journey for the person looking, from the facts given. */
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
  return masterJourney({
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
 * A collective's Master, one title at a time (Maël 23/11/2026, « 1 par
 * son », lot 8): the journey of that title alone, its steps' states read
 * from its own facts (titleFacts), for the spine and the head of its pages.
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
    const unsourced = titlesWithoutSource(facts);
    const others = unsourced.filter((x) => x.id !== masterId);
    // A shortcut to each title's Source still to confirm (Sacha 29/11/2026:
    // « ça me dit que je suis bloqué, mais ne me donne pas de raccourci »).
    const linksOf = (titles: Unsourced[]) =>
      titles.map((x) => ({
        label: masterJourneyText.prereq.sourceLink(x.title, x.missing),
        href: `${masterStepHref(projectId, "source")}?titre=${x.id}`,
      }));
    const withLinks = (prereq: JourneyPrereq): JourneyPrereq =>
      prereq.key === "source-confirmed" && !prereq.done
        ? { ...prereq, links: linksOf(unsourced) }
        : prereq;
    const sourced = own.find((s) => s.key === "source")?.status === "done";
    // A master final received from outside: its Brief was done elsewhere
    // too, never the project's.
    const title = facts.titles.find((x) => x.id === masterId);
    const received =
      title !== undefined &&
      journeyTitleStatus(facts, title).source === "received";
    return own.map((step) => {
      // A title added after the Brief: its Mixage waits for its own source
      // (the Brief, shared, is done already).
      if (step.key === "mix" && step.status !== "done" && !sourced)
        return { ...step, status: "blocked" as const, actor: null };
      // One Brief for the project (décision 4): the same step on every
      // title, never open on one and locked on another (audit du 28/11).
      if (step.key === "brief" && !received) {
        const shared = steps.find((s) => s.key === "brief") ?? step;
        return { ...shared, external: shared.external?.map(withLinks) };
      }
      // The package leaves for every title at once: while another title
      // waits for its source, nothing can be sent for this one either.
      if (
        step.key === "mix" &&
        others.length > 0 &&
        step.status !== "done" &&
        !liveTransmission(facts, "mix")
      )
        return {
          ...step,
          status: "blocked" as const,
          actor: null,
          external: [
            ...(step.external ?? []),
            {
              key: "others-source",
              label: masterJourneyText.prereq.othersSource(
                others.map((x) => `« ${x.title} »`).join(", "),
                others.length > 1,
              ),
              done: false,
              links: linksOf(others),
            },
          ],
        };
      return step;
    });
  },
);

type Unsourced = { id: string; title: string; missing: boolean };

/** The titles in the Master's flow still without a confirmed source (none,
 * a mix validated or a master final received: past it), `missing` when
 * there is no file to confirm yet. */
function titlesWithoutSource(facts: MasterJourneyFacts): Unsourced[] {
  return facts.titles.flatMap((title) => {
    const { source } = journeyTitleStatus(facts, title);
    return source === "missing" || source === "to_confirm"
      ? [{ id: title.id, title: title.title, missing: source === "missing" }]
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
