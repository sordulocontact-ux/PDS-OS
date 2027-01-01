import { AddPosition } from "@/components/production/teams/add-position";
import { PositionRead } from "@/components/production/teams/position-read";
import { PositionRow } from "@/components/production/teams/position-row";
import type { SeatPeople } from "@/components/production/teams/position-seat";
import {
  TeamBriefCard,
  TransmitButton,
} from "@/components/production/teams/team-brief";
import { StepSection } from "@/components/shell/journey/step-section";
import { Rows } from "@/components/ui/rows";
import { StatusBadge } from "@/components/ui/status-badge";
import { productionNeeds } from "@/lib/i18n/fr/production-needs";
import { productionPreprod } from "@/lib/i18n/fr/production-preprod";
import type { ProductionBriefChoices } from "@/lib/production/brief";
import type { BriefView } from "@/lib/production/preprod/overview";
import { teamMembers } from "@/lib/production/preprod/team";
import { FAMILY_TEAM } from "@/lib/production/preprod/team-briefs";
import type { TeamBrief } from "@/lib/production/preprod/types";
import {
  NEED_FAMILIES,
  suggestNeeds,
  type NeedFamily,
} from "@/lib/production/roles";
import type { Holder, ProductionNeed } from "@/lib/production/sheet";
import { formatDate } from "@/lib/release/format";
import { teamBriefTone } from "@/lib/ui/state-tones";

const t = productionNeeds;
const b = productionPreprod.briefs;

/**
 * « Équipes » of a shoot (Sacha, 01/01/2027, proto « Équipes d'un
 * tournage », « Réuni »): each team once, in NEED_FAMILIES' order (never
 * image and sound together) — who holds its positions, what it receives of
 * the brief, its own instructions, then « Transmettre ». PO suggests
 * positions from the brief's choices (code, suggestNeeds) and known
 * profiles, a person chooses. Read only without `canOrganize`.
 */
export function TeamsSection({
  projectId,
  deliverableId,
  sheetId,
  needs,
  director,
  choices,
  briefs,
  rows,
  canOrganize,
  ...people
}: {
  projectId: string;
  deliverableId: string;
  sheetId: string;
  needs: ProductionNeed[];
  director: Holder | null;
  choices: ProductionBriefChoices;
  briefs: BriefView[];
  rows: TeamBrief[];
  canOrganize: boolean;
} & SeatPeople) {
  const suggestions = canOrganize ? suggestNeeds(choices, needs) : [];
  const members = teamMembers(needs);
  const recipientsOf = (family: NeedFamily) => [
    ...new Set([
      ...(family === "direction" && director ? [director.name] : []),
      ...members.filter((m) => m.family === family).map((m) => m.holder.name),
    ]),
  ];
  const teams = NEED_FAMILIES.flatMap((family) => {
    const brief = briefs.find((x) => x.team === FAMILY_TEAM[family]);
    return brief ? [{ family, brief, recipients: recipientsOf(family) }] : [];
  });
  const waiting = teams.filter(
    (x) => x.brief.state !== "transmitted" && x.recipients.length > 0,
  );
  return (
    <StepSection
      id="production-needs"
      title={t.title}
      className="mx-auto w-full max-w-3xl"
    >
      <div className="flex flex-col gap-9 pt-2">
        {teams.map(({ family, brief, recipients }) => {
          const titleId = `production-needs-${family}-title`;
          const own = needs.filter((n) => n.family === family);
          const row = rows.find((r) => r.team === brief.team);
          return (
            <section
              key={family}
              id={`brief-${brief.team}`}
              aria-labelledby={titleId}
              className="@container flex scroll-mt-6 flex-col gap-3"
            >
              <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <h4 id={titleId} className="font-medium">
                    {t.families[family]}
                  </h4>
                  <StatusBadge tone={teamBriefTone[brief.state]} size="sm">
                    {b.states[brief.state]}
                  </StatusBadge>
                  {row?.transmittedAt && row.transmittedBy && (
                    <span className="text-caption text-[color:var(--text-tertiary)]">
                      {b.transmittedBy(
                        row.transmittedBy,
                        formatDate(row.transmittedAt),
                      )}
                    </span>
                  )}
                </div>
                {canOrganize && brief.state !== "transmitted" && (
                  <TransmitButton
                    projectId={projectId}
                    deliverableId={deliverableId}
                    teams={[brief.team]}
                    recipients={recipients}
                    again={brief.state === "outdated"}
                  />
                )}
              </div>
              {(canOrganize || own.length > 0 || family === "direction") && (
                <Rows label={t.families[family]}>
                  {family === "direction" && (
                    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4">
                      <span className="font-medium">{t.director.label}</span>
                      <span
                        className={
                          director ? undefined : "text-muted-foreground"
                        }
                      >
                        {director?.name ?? t.director.missing}
                      </span>
                    </li>
                  )}
                  {own.map((need) =>
                    canOrganize ? (
                      <PositionRow
                        key={need.id}
                        projectId={projectId}
                        need={need}
                        {...people}
                      />
                    ) : (
                      <PositionRead key={need.id} need={need} />
                    ),
                  )}
                  {canOrganize && (
                    <AddPosition
                      projectId={projectId}
                      sheetId={sheetId}
                      family={family}
                      suggestions={suggestions.filter(
                        (s) => s.family === family,
                      )}
                    />
                  )}
                </Rows>
              )}
              <TeamBriefCard
                projectId={projectId}
                sheetId={sheetId}
                team={brief.team}
                content={brief.content}
                canOrganize={canOrganize}
              />
            </section>
          );
        })}
        {canOrganize && waiting.length > 1 && (
          <div>
            <TransmitButton
              all
              projectId={projectId}
              deliverableId={deliverableId}
              teams={waiting.map((x) => x.brief.team)}
              recipients={[...new Set(waiting.flatMap((x) => x.recipients))]}
            />
          </div>
        )}
      </div>
    </StepSection>
  );
}
