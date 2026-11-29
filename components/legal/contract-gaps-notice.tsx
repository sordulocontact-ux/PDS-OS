import { buttonVariants, ButtonRoll } from "@/components/ui/button";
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
 * Where each missing contract is made (audit du 29/11/2026: one generic
 * link, for the Juridique only): whoever opens the Juridique gets one link
 * per person, on their title's journey; anyone else reads who answers for
 * the Juridique (the project's owner).
 */
async function GapWays({
  projectId,
  gaps,
  canOpenLegal,
}: {
  projectId: string;
  gaps: ContractGap[];
  canOpenLegal: boolean;
}) {
  if (!canOpenLegal) {
    const owner = (await getProject(projectId))?.ownerName;
    return owner ? (
      <p className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
        {t.callout.owner(owner)}
      </p>
    ) : null;
  }
  const ways = [
    ...new Map(
      gaps.map((gap) => [`${gap.titleId}|${gap.artist}`, gap] as const),
    ).values(),
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {ways.map((gap) => (
        <ViewLink
          key={`${gap.titleId}|${gap.artist}`}
          href={withTitre(routes.projectLegal(projectId), gap.titleId)}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ButtonRoll>
            {gap.named
              ? t.callout.openOn(gap.artist, gap.title)
              : t.callout.open(gap.artist)}
          </ButtonRoll>
        </ViewLink>
      ))}
    </div>
  );
}

/**
 * A collective's missing participation contracts, upstream (lot 12,
 * décision 6): what the shoot and the release would refuse, named; the
 * preparation and the recording go on. Nothing when every contract is
 * signed or waived.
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
  // manage_legal: a link per missing contract, else who answers for it.
  canOpenLegal: boolean;
  // Outside the project's pages (a studio session): which project.
  projectTitle?: string;
}) {
  if (shoot.length === 0 && release.length === 0) return null;
  // The same participations for both: said once.
  const same = gapNames(shoot) === gapNames(release);
  return (
    <div className="flex flex-col items-start gap-3">
      <ToneCallout tone="warning">
        <span className="flex flex-col gap-1">
          <b className="font-semibold">
            {projectTitle ? t.callout.titleOf(projectTitle) : t.callout.title}
          </b>
          {same ? (
            <span>{t.callout.both(gapNames(shoot))}</span>
          ) : (
            <>
              {shoot.length > 0 && (
                <span>{t.callout.shoot(gapNames(shoot))}</span>
              )}
              {release.length > 0 && (
                <span>{t.callout.release(gapNames(release))}</span>
              )}
            </>
          )}
          <span>{t.callout.body}</span>
        </span>
      </ToneCallout>
      <GapWays
        projectId={projectId}
        gaps={[...shoot, ...release]}
        canOpenLegal={canOpenLegal}
      />
    </div>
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
  const names = gapNames(gaps);
  return (
    <div className="flex flex-col items-start gap-3">
      <ToneCallout tone={upstream ? "info" : "warning"}>
        {upstream ? (
          t.shoot.readiness(names)
        ) : (
          <span className="flex flex-col gap-1">
            <b className="font-semibold">{t.shoot.blocked(names)}</b>
            <span>{t.shoot.how(gaps.length)}</span>
          </span>
        )}
      </ToneCallout>
      <GapWays projectId={projectId} gaps={gaps} canOpenLegal={canOpenLegal} />
    </div>
  );
}
