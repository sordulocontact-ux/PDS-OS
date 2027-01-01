"use client";

import { ConfirmButton } from "@/components/ui/confirm-button";
import { FactList } from "@/components/ui/fact-list";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import { sectionCardClass } from "@/components/ui/section-card";
import { productionPreprod } from "@/lib/i18n/fr/production-preprod";
import {
  saveTeamBrief,
  transmitTeamBriefs,
} from "@/lib/production/preprod/actions-briefs";
import {
  MAX_TEAM_FIELD,
  TEAM_FIELDS,
  type Team,
  type TeamBriefContent,
} from "@/lib/production/preprod/team-briefs";
import { cn } from "@/lib/utils";

const t = productionPreprod.briefs;

/** What a team receives: the extract computed from the Fiche and the
 * director's brief, then what is its own, written in place. */
export function TeamBriefCard({
  projectId,
  sheetId,
  team,
  content,
  canOrganize,
}: {
  projectId: string;
  sheetId: string;
  team: Team;
  content: TeamBriefContent;
  canOrganize: boolean;
}) {
  const own = TEAM_FIELDS[team].map((key) => ({
    key,
    label: t.fields[key],
    value: content.fields[key] ?? null,
  }));
  const facts = canOrganize ? content.extract : [...content.extract, ...own];
  if (!canOrganize && facts.every((f) => !f.value)) return null;
  return (
    <div className={cn(sectionCardClass, "flex flex-col gap-4")}>
      <FactList hideEmpty facts={facts} />
      {canOrganize &&
        own.map(({ key, label, value }) => {
          const id = `brief-${team}-${key}`;
          return (
            <div key={key} className="flex flex-col gap-1.5">
              <label htmlFor={id} className="text-sm font-medium">
                {label}
              </label>
              <SavedTextArea
                id={id}
                label={label}
                value={value ?? ""}
                rows={1}
                maxLength={MAX_TEAM_FIELD}
                doneMessage={t.saved}
                onSave={(text) =>
                  saveTeamBrief({
                    projectId,
                    sheetId,
                    team,
                    fields: { [key]: text },
                  })
                }
              />
            </div>
          );
        })}
    </div>
  );
}

/** « Transmettre », one team or every team that has someone; asked first,
 * with who receives it. */
export function TransmitButton({
  projectId,
  deliverableId,
  teams,
  recipients,
  again = false,
  all = false,
}: {
  projectId: string;
  deliverableId: string;
  teams: Team[];
  recipients: string[];
  again?: boolean;
  all?: boolean;
}) {
  const label = all
    ? t.transmitAll(teams.length)
    : again
      ? t.retransmit
      : t.transmit;
  return (
    <ConfirmButton
      label={label}
      variant={all ? "default" : "outline"}
      size={all ? "lg" : "sm"}
      title={
        all
          ? t.transmitAllTitle(teams.length)
          : t.transmitTitle(t.teams[teams[0]])
      }
      body={t.transmitBody(recipients.join(", "))}
      confirmLabel={again ? t.retransmit : t.transmit}
      pendingLabel={t.transmitting}
      done={all ? t.transmittedAll : t.transmitted}
      run={() => transmitTeamBriefs({ projectId, deliverableId, teams })}
    />
  );
}
