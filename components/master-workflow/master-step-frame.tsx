import { ProjectHeader } from "@/components/projects/project-header";
import { JourneyLayout } from "@/components/shell/journey/journey-layout";
import { JourneyStepsFrieze } from "@/components/shell/journey/journey-steps-frieze";
import { StepPanel } from "@/components/shell/journey/step-panel";
import { PageAsideHost } from "@/components/shell/page-aside";
import { ModuleAttention } from "@/components/shell/module/module-attention";
import {
  StepBlockers,
  StepToolsBlock,
} from "@/components/shell/module/step-tools-block";
import { ContactLinksSection } from "@/components/portal/contact-links-section";
import { WhoDoesWhatButton } from "@/components/shell/module/who-does-what-button";
import { routes } from "@/lib/auth/redirects";
import { todayInParis } from "@/lib/insights/dates";
import { masterFinal } from "@/lib/i18n/fr/master-final";
import { masterJourney } from "@/lib/i18n/fr/master-journey";
import { moduleFrame } from "@/lib/i18n/fr/module-frame";
import {
  masterJourneyContext,
  masterTitleJourney,
} from "@/lib/master-workflow/journey-context";
import { masterRoles } from "@/lib/master-workflow/roles";
import {
  titleCrumb,
  type MasterTitleScope,
} from "@/lib/master-workflow/title-scope";
import { stepChoiceKey, type StepRef } from "@/lib/step-tools/model";
import { projectHeaderData } from "@/lib/projects/header";
import type { ModuleFact } from "@/lib/ui/module-frame";
import type { MasterStepKey } from "@/lib/ui/master-steps";
import { loadRelease, PROJECT_RELEASE } from "@/lib/release/queries";
import { createClient } from "@/lib/supabase/server";
import { formatDay } from "@/lib/utils/day";

const fr = { masterFinal, masterJourney, moduleFrame };

const t = fr.masterJourney;

/**
 * The Master's facts under its title: the master final's date, then the
 * release — never « projet · artiste », which the project's bar already
 * names (docs/DESIGN.md, « En-tête de module », point 4). A collective's
 * title: its own release, not the project's due date (Sacha, 27/11/2026:
 * « Assurance 30 · PDS », « Échéance du projet » on the Source of « Marée
 * haute »); the title is named by the trail.
 */
export async function masterFacts(
  projectId: string,
  titleScope: MasterTitleScope | null = null,
  // The master final's date: at the Master's entry only. A step's head no
  // longer says it (audit Master du 04/12/2026, M-G14: « dépassée » in red
  // on every step, tied to no gesture); the Brief's planche holds it.
  withDue = true,
): Promise<ModuleFact[]> {
  const [data, { facts, steps }, titleRelease] = await Promise.all([
    projectHeaderData(projectId),
    masterJourneyContext(projectId),
    titleScope ? loadTitleRelease(projectId, titleScope) : null,
  ]);
  const due = facts.brief?.masterFinalDue;
  // Past and the master final not there yet: said so, never a date that
  // reads as still ahead (audit of 29/11/2026, 21).
  const late = due
    ? due.slice(0, 10) < todayInParis() &&
      steps.find((s) => s.key === "final")?.status !== "done"
    : false;
  const release = titleScope
    ? titleRelease
      ? [
          {
            key: "release",
            label: fr.moduleFrame.facts.release,
            value: formatDay(titleRelease),
          },
        ]
      : []
    : (data?.facts ?? []).filter((f) => f.key === "release");
  return [
    ...(due && withDue
      ? [
          {
            key: "master-final",
            label: t.facts.masterFinal,
            value: late ? fr.masterFinal.late(formatDay(due)) : formatDay(due),
          },
        ]
      : []),
    ...release,
  ];
}

/** A collective's title's release date, else its compilation's. */
async function loadTitleRelease(
  projectId: string,
  scope: MasterTitleScope,
): Promise<string | null> {
  const supabase = await createClient();
  try {
    const [own, compilation] = await Promise.all([
      loadRelease(supabase, projectId, {
        kind: "title",
        titleId: scope.active.titleId,
      }),
      loadRelease(supabase, projectId, PROJECT_RELEASE),
    ]);
    return (
      own?.planned_release_date ?? compilation?.planned_release_date ?? null
    );
  } catch (error) {
    // A fact of the head never takes the page down.
    console.error("masterFacts release:", error);
    return null;
  }
}

/**
 * The frame of a Master step (docs/VISION-UX.md § 4, JourneyLayout with its
 * frieze, Sacha 04/12/2026): the head (h1 = the step's title, its due
 * date, « Qui fait quoi », the Master's facts), the frieze of the five
 * steps, then the open step alone, full width. A collective's titles are
 * listed at the Master's entry (MasterTitlesPage), not under each step: a
 * title one enters from that list has the arrow back to it before its
 * title (Sacha, 04/12/2026).
 */
export async function MasterStepFrame({
  projectId,
  stepKey,
  children,
  slots,
  titleScope = null,
}: {
  projectId: string;
  stepKey: MasterStepKey;
  children: React.ReactNode;
  slots?: Omit<React.ComponentProps<typeof StepPanel>, "step" | "steps">;
  // A collective (lot 8): the title the page shows, named in the trail
  // (Master ▸ titre ▸ étape) with its siblings, kept from step to step.
  titleScope?: MasterTitleScope | null;
}) {
  const {
    steps: own,
    facts: rows,
    project,
  } = await masterJourneyContext(projectId);
  // A collective: the journey of the title shown, its states its own
  // (Maël 23/11/2026, « 1 par son »), each step keeping the title.
  const steps = titleScope
    ? await masterTitleJourney(projectId, titleScope.active.masterId)
    : own;
  const step = steps.find((s) => s.key === stepKey);
  if (!step) return null;
  const titled = titleScope
    ? steps.map((s) => ({
        ...s,
        href: `${s.href}?titre=${titleScope.active.masterId}`,
        actor: s.actor?.href
          ? { ...s.actor, href: keepTitre(s.actor.href, titleScope) }
          : s.actor,
      }))
    : steps;
  // Blockers and noted information of the step (C6).
  const stepRef: StepRef = { projectId, module: "master", stepKey };
  const choices = steps.map((s) => ({
    key: stepChoiceKey({ module: "master", stepKey: s.key }),
    label: s.title,
  }));
  const roles = masterRoles(rows, project.ownerName, projectId);
  // Entered from the list of titles, which only a collective of several
  // live titles shows (/master opens the only one directly).
  const fromList = Boolean(
    titleScope?.collective && titleScope.choices.length > 1,
  );
  return (
    // The step's anchored frames (the Brief's dates, a round's follow-up)
    // open at its right (PageAside).
    <div className="flex min-w-0 items-start gap-6">
      <div className="min-w-0 flex-1">
        <JourneyLayout
          frieze={<JourneyStepsFrieze steps={titled} open={stepKey} compact />}
          head={
            <>
              <ProjectHeader
                projectId={projectId}
                steps={titled}
                head={step}
                back={
                  fromList
                    ? {
                        href: routes.projectMaster(projectId),
                        label: t.backToList,
                      }
                    : undefined
                }
                extraCrumbs={
                  titleScope
                    ? [titleCrumb(projectId, stepKey, titleScope)]
                    : undefined
                }
                facts={masterFacts(projectId, titleScope, false)}
                actions={
                  <WhoDoesWhatButton
                    {...roles}
                    personLinks={
                      <ContactLinksSection
                        projectId={projectId}
                        sub={(roles.links?.length ?? 0) > 0}
                      />
                    }
                  />
                }
              />
              <ModuleAttention
                stepRef={stepRef}
                modules={["master"]}
                steps={choices}
              />
            </>
          }
        >
          <StepPanel
            step={step}
            steps={titled}
            blockedLabel={t.blocked}
            {...slots}
            // Outside the inert content of a locked step (StepPanel).
            blockers={
              <>
                {slots?.blockers}
                <StepBlockers stepRef={stepRef} steps={choices} />
              </>
            }
            notes={
              <>
                {slots?.notes}
                <StepToolsBlock
                  stepRef={stepRef}
                  steps={choices}
                  locked={step.status === "blocked"}
                />
              </>
            }
          >
            {children}
          </StepPanel>
        </JourneyLayout>
      </div>
      <PageAsideHost />
    </div>
  );
}

/** An action's link keeping the title shown, before any anchor. */
function keepTitre(href: string, scope: MasterTitleScope): string {
  const hash = href.indexOf("#");
  const path = hash >= 0 ? href.slice(0, hash) : href;
  const anchor = hash >= 0 ? href.slice(hash) : "";
  return `${path}${path.includes("?") ? "&" : "?"}titre=${scope.active.masterId}${anchor}`;
}
