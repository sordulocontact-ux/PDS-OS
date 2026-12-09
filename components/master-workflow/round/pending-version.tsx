import { BlockerCallout } from "@/components/ui/blocker-callout";
import { ToneCallout } from "@/components/ui/tone-callout";
import { masterJourney } from "@/lib/i18n/fr/master-journey";
import { masterRound } from "@/lib/i18n/fr/master-round";
import type { MixVersion } from "@/lib/master-workflow/mix-types";
import type { RoundStepView } from "@/lib/master-workflow/round-step";
import { masterStepHref } from "@/lib/ui/master-steps";

import { RoundVersionCard } from "./round-version-card";
import { VersionDecision } from "./version-decision";
import { VersionFeedback } from "./version-feedback";

const fr = { masterJourney, masterRound };

const t = fr.masterRound;

/**
 * The latest version, still undecided, as one card (audit Master du
 * 04/12/2026, M-G9; proto « Valider le Mix V1 »): the file, the team's
 * feedback inside, and at its foot the validator's decision. Who is awaited
 * otherwise is said once, by the step (StepWaiting, or under the owner's
 * gestures), never again in the card.
 */
export function PendingVersion({
  round,
  version,
  previous,
  engineer,
  viewerIsOwner,
}: {
  round: RoundStepView;
  version: MixVersion;
  // The version before it, whose request this one answers.
  previous: MixVersion | null;
  engineer: string;
  viewerIsOwner: boolean;
}) {
  const label = fr.masterJourney.versionLabel[round.stage];
  const extra = round.extras[version.id];
  const working = extra?.working ?? false;
  const foot =
    working || round.versions.canDecide ? (
      <>
        {working && (
          <>
            <ToneCallout tone="warning">
              {t.decision.working(extra?.source ?? "")}
            </ToneCallout>
            <BlockerCallout
              blockers={[
                extra?.finalVocals
                  ? { text: t.decision.unblock.newMix(engineer), href: null }
                  : {
                      text: t.decision.unblock.vocals,
                      // The title of this version (a collective, lot 8).
                      href: `${masterStepHref(round.view.projectId, "source")}?titre=${version.masterId}`,
                    },
              ]}
              then={t.decision.unblock.then(engineer)}
            />
          </>
        )}
        {round.versions.canDecide && (
          <VersionDecision
            projectId={round.view.projectId}
            versionId={version.id}
            label={label}
            engineer={engineer}
            working={working}
          />
        )}
      </>
    ) : null;
  return (
    <RoundVersionCard
      round={round}
      version={version}
      previous={previous}
      engineer={engineer}
      pending
      foot={foot}
    >
      <VersionFeedback
        projectId={round.view.projectId}
        label={label}
        version={version}
        engineer={engineer}
        validator={round.validator ?? "—"}
        canTransmit={
          viewerIsOwner && !round.versions.canDecide && !version.feedbackSentAt
        }
      />
    </RoundVersionCard>
  );
}
