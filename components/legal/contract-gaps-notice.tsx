import { Fragment } from "react";

import { ContractWaiverButtons } from "@/components/legal/participations/waiver-actions";
import { ToneCallout } from "@/components/ui/tone-callout";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import { participationWaivers } from "@/lib/i18n/fr/participation-waivers";
import { gapNames, type ContractGap } from "@/lib/legal/contract-gaps";
import { withTitre } from "@/lib/legal/title-groups";
import { getProject } from "@/lib/projects/queries";

const fr = { participationWaivers };
const t = fr.participationWaivers;

/**
 * Who has not signed, each name the way to their contract on its title's
 * journey (01/01/2027: the names were written once in the warning and again
 * on a row of buttons under it); plain names for anyone without the
 * Juridique. The same words as `gapNames`, each entry once.
 */
function GapPeople({
  projectId,
  gaps,
  canOpenLegal,
}: {
  projectId: string;
  gaps: ContractGap[];
  canOpenLegal: boolean;
}) {
  const people = [
    ...new Map(
      gaps.map((gap) => [`${gap.titleId}|${gap.artist}`, gap] as const),
    ).entries(),
  ];
  return people.map(([key, gap], index) => (
    <Fragment key={key}>
      {index > 0 && ", "}
      {canOpenLegal ? (
        <ViewLink
          href={withTitre(routes.projectLegal(projectId), gap.titleId)}
          title={t.callout.open(gap.artist)}
          className="rounded-sm font-semibold text-inherit underline underline-offset-2 outline-offset-2 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)]"
        >
          {gapNames([gap])}
        </ViewLink>
      ) : (
        gapNames([gap])
      )}
    </Fragment>
  ));
}

/** Anyone without the Juridique: who answers for it (the project's owner). */
async function LegalOwner({ projectId }: { projectId: string }) {
  const owner = (await getProject(projectId))?.ownerName;
  return owner ? <span>{t.callout.owner(owner)}</span> : null;
}

/**
 * A collective's missing participation contracts, upstream (lot 12,
 * décision 6): what the shoot and the release would refuse, and for whom.
 * Nothing when every contract is signed or waived.
 */
export function ContractGapsCallout({
  projectId,
  shoot,
  release,
  canOpenLegal,
  projectTitle,
}: {
  projectId: string;
  shoot: ContractGap[];
  release: ContractGap[];
  // manage_legal: each name opens its contract, else who answers for it.
  canOpenLegal: boolean;
  // Outside the project's pages (a studio session): which project.
  projectTitle?: string;
}) {
  if (shoot.length === 0 && release.length === 0) return null;
  // The same participations for both: said once.
  const same = gapNames(shoot) === gapNames(release);
  const lines = same
    ? [{ label: t.callout.both, gaps: shoot }]
    : [
        { label: t.callout.shoot, gaps: shoot },
        { label: t.callout.release, gaps: release },
      ].filter((line) => line.gaps.length > 0);
  return (
    <ToneCallout tone="warning" contentClassName="flex flex-col gap-1">
      <b className="font-semibold">
        {projectTitle ? t.callout.titleOf(projectTitle) : t.callout.title}
      </b>
      {lines.map((line) => (
        <span key={line.label}>
          {line.label}{" "}
          <GapPeople
            projectId={projectId}
            gaps={line.gaps}
            canOpenLegal={canOpenLegal}
          />
        </span>
      ))}
      {!canOpenLegal && <LegalOwner projectId={projectId} />}
    </ToneCallout>
  );
}

/**
 * The shoot of a deliverable, blocked (lot 12): which contract is missing,
 * and how to go on (the contract signed, or the direction's waiver).
 * `upstream`: before « Prête pour tournage », said as information only.
 */
export function ShootContractNotice({
  projectId,
  gaps,
  canOpenLegal,
  upstream = false,
}: {
  projectId: string;
  gaps: ContractGap[];
  canOpenLegal: boolean;
  upstream?: boolean;
}) {
  if (gaps.length === 0) return null;
  const words = upstream ? t.shoot.readiness : t.shoot.blocked;
  const sentence = (
    <>
      {words.before(gaps[0].artist)}
      <GapPeople
        projectId={projectId}
        gaps={gaps}
        canOpenLegal={canOpenLegal}
      />
      {words.after}
    </>
  );
  return (
    <ToneCallout
      tone={upstream ? "info" : "warning"}
      contentClassName="flex flex-col gap-1"
    >
      {upstream ? (
        <span>{sentence}</span>
      ) : (
        <>
          <b className="font-semibold">{sentence}</b>
          <span>{t.shoot.how(gaps.length)}</span>
        </>
      )}
      <span className="flex flex-wrap items-center gap-2 empty:hidden">
        <ContractWaiverButtons
          projectId={projectId}
          gaps={gaps}
          scope="shoot"
        />
      </span>
      {!canOpenLegal && <LegalOwner projectId={projectId} />}
    </ToneCallout>
  );
}
