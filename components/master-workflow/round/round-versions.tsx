import { VersionCard } from "@/components/ui/version-card";
import { StepSection } from "@/components/shell/journey/step-section";
import { masterJourney } from "@/lib/i18n/fr/master-journey";
import { masterRound } from "@/lib/i18n/fr/master-round";
import type { RoundStepView } from "@/lib/master-workflow/round-step";

import { PendingVersion } from "./pending-version";
import { RoundVersionCard } from "./round-version-card";
import { ReopenMenu } from "./version-decision";

const fr = { masterJourney, masterRound };

const t = fr.masterRound;

type Props = {
  round: RoundStepView;
  engineer: string;
  viewerIsOwner: boolean;
  // Versions already shown at the head of the step (RoundLead): only the
  // older ones of their title are listed here.
  leadIds?: ReadonlySet<string>;
};

/**
 * « Mix · n versions » (proto): per title, the latest version open, the
 * older ones folded; each one card, its feedback and its decision inside,
 * and once validated « Rouvrir le mix » at its foot for the owner.
 */
export function RoundVersions({
  round,
  engineer,
  viewerIsOwner,
  leadIds,
}: Props) {
  const label = fr.masterJourney.versionLabel[round.stage];
  const titles = round.versions.titles.filter((x) => x.versions.length > 0);
  const several = round.versions.titles.length > 1;
  // No version yet: who deposits it is said once, by the step's waiting
  // line (or under the owner's gestures); a closed link has its own card.
  if (titles.length === 0) return null;
  return (
    <div className="flex flex-col gap-5">
      {titles.map((title) => {
        const [latest, ...older] = title.versions;
        const inLead = leadIds?.has(latest.id) ?? false;
        if (inLead && older.length === 0) return null;
        const extra = round.extras[latest.id];
        const approved = title.versions.find((v) => v.decision === "approved");
        // Newest first: the one after a version in the list came before it.
        const previousOf = (v: (typeof older)[number]) =>
          title.versions[title.versions.indexOf(v) + 1] ?? null;
        const pending = latest.decision === null && !extra?.reopenedAt;
        const card = (
          v: (typeof older)[number],
          foot: React.ReactNode = null,
        ) => (
          <RoundVersionCard
            key={v.id}
            round={round}
            version={v}
            previous={previousOf(v)}
            engineer={engineer}
            foot={foot}
          />
        );
        // The validated version says who validated it, and « Rouvrir le
        // mix » under it, at the foot of its card (M-G9).
        // A master came back on this mix: why it stays closed, before any
        // reason is asked (proto: « refus dit avant le motif »).
        const reopen =
          viewerIsOwner && approved?.id === latest.id ? (
            round.stage === "mix" && round.mastered.includes(title.masterId) ? (
              <p className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
                {t.reopen.errors.started}
              </p>
            ) : (
              <ReopenMenu
                projectId={round.view.projectId}
                versionId={latest.id}
                stage={round.stage}
              />
            )
          ) : null;
        return (
          <StepSection
            key={title.masterId}
            className="gap-3"
            title={`${several ? `« ${title.title} » · ` : ""}${t.versions.title(label, title.versions.length)}`}
          >
            {!inLead && !approved && pending ? (
              <PendingVersion
                round={round}
                version={latest}
                previous={previousOf(latest)}
                engineer={engineer}
                viewerIsOwner={viewerIsOwner}
              />
            ) : (
              !inLead && card(latest, reopen)
            )}
            {older.length > 0 && (
              <VersionCard title={t.versions.previous(older.length)}>
                {older.map((v) => card(v))}
              </VersionCard>
            )}
          </StepSection>
        );
      })}
    </div>
  );
}
