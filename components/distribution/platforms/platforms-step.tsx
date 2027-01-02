import {
  AddPlatform,
  DeclareAvailability,
  DetectNow,
} from "@/components/distribution/platforms/platform-tools";
import {
  PlatformRow,
  type PlatformLine,
} from "@/components/distribution/platforms/platform-row";
import { todayInParis } from "@/lib/contracts/types";
import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { ToneCallout } from "@/components/ui/tone-callout";
import { ViewLink } from "@/components/ui/view-link";
import type { DistributionContext } from "@/lib/distribution/journey-context";
import { platformLabel } from "@/lib/distribution/platforms";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { distributionStepHref } from "@/lib/ui/distribution-steps";
import { formatShortDay, formatShortInstant } from "@/lib/utils/day";

const fr = { distribution, distributionJourney };

const t = fr.distributionJourney.platforms;
const p = fr.distribution.platforms;

/**
 * « Plateformes » (audit du 04/12/2026, lot 8): the public availability in
 * a line, then one card per platform — the link the detection proposed or
 * a person pasted, never a verification — and what a person saw by opening
 * it; the anomalies they opened.
 */
export function PlatformsStep({ ctx }: { ctx: DistributionContext }) {
  const view = ctx.platforms;
  const step = ctx.steps.find((s) => s.key === "platforms");
  // Closed with reserves: the step is over with the workflow (read only); a
  // reopening of the closure brings the verifications back.
  const closed = step?.status === "done" && step.reserve === true;
  const mine = view.canCheck && step?.status !== "blocked" && !closed;
  const declared = view.cycle?.available ?? null;
  const detected = view.platforms.some((x) => x.suggestedAt);
  const verified = view.availability.verified;
  const lines: PlatformLine[] = view.platforms.map((x) => {
    const url = x.url ?? x.suggestion;
    const day = x.fromDetection ?? (x.url ? null : x.suggestedAt);
    const nextCount =
      x.reference && x.verification !== "verified" ? verified + 1 : verified;
    return {
      platform: x.platform,
      name: platformLabel(x),
      extra: !x.reference,
      url,
      saved: x.url !== null,
      source: day
        ? t.fromDetection(formatShortDay(day, { bare: true }))
        : url
          ? null
          : t.noLink(detected),
      verification: x.verification,
      compliance: x.compliance,
      by: x.verified
        ? t.verifiedBy(
            x.verified.by,
            formatShortInstant(x.verified.at),
            x.verificationNote ?? x.complianceNote,
          )
        : null,
      seen:
        x.verification === "verified" && x.observedOn
          ? t.seenLine(
              formatShortDay(x.observedOn, { bare: true }),
              x.territory,
            )
          : null,
      proof: x.proof
        ? { label: t.proofLabel(x.proof.name), href: x.proof.href }
        : x.proofUrl
          ? { label: t.proofLinkLabel, href: x.proofUrl }
          : null,
      nextCount,
    };
  });
  // The territory typed last, proposed for the next platform.
  const territory =
    [...view.platforms]
      .filter((x) => x.territory && x.verified)
      .sort((a, b) =>
        (b.verified?.at ?? "").localeCompare(a.verified?.at ?? ""),
      )[0]?.territory ?? "";
  const done = step?.status === "done";
  return (
    <div className="flex flex-col gap-4">
      {/* « Disponibilité publique » as a line (no « libellé | valeur »
          grid): its state, how many are verified; who declared it in ⓘ. */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[color:var(--border-hairline)] bg-card px-4 py-3">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span>{t.availability}</span>
          <span className="text-[color:var(--text-secondary)]">
            {p.availabilityStates[view.availability.state]} ·{" "}
            {t.count(view.availability.verified)}
          </span>
          <FactSourceHint
            label={t.summary(
              view.availability.verified,
              declared
                ? t.declaredBy(
                    formatShortInstant(declared.declaredAt),
                    declared.declaredBy,
                    Boolean(declared.proof || declared.proofUrl),
                  )
                : null,
            )}
          />
        </span>
        {mine && view.canEdit && !declared && (
          <DeclareAvailability
            projectId={ctx.project.id}
            early={
              (ctx.paramsData.releaseDate ?? "") > todayInParis(new Date())
                ? ctx.paramsData.releaseDay
                : null
            }
          />
        )}
      </div>
      {/* The detection only helps: a person pastes the links (D-B4). */}
      {step?.status === "waiting" && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-body-sm text-[color:var(--text-secondary)]">
          <span>{t.detectionLine(ctx.paramsData.releaseDay)}</span>
          {mine && <DetectNow projectId={ctx.project.id} />}
        </div>
      )}
      <div className="@container">
        <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
          {lines.map((line) => (
            <PlatformRow
              key={line.platform}
              projectId={ctx.project.id}
              line={line}
              canAct={mine}
              canEdit={mine && view.canEdit}
              organizationId={view.organizationId}
              territory={territory}
              members={ctx.closure.members}
              ownerPersonId={ctx.project.ownerPersonId}
            />
          ))}
          {mine && view.canEdit && (
            <div className="flex min-h-28 items-center justify-center rounded-xl border-[1.5px] border-dashed border-[color:var(--border-default)] p-4">
              <AddPlatform projectId={ctx.project.id} />
            </div>
          )}
        </div>
      </div>
      {/* The anomalies they opened are in the « Anomalies » frame of the
          head (anomalies-aside.tsx), with the module where each is fixed. */}
      {closed ? (
        <ToneCallout
          tone="warning"
          as="div"
          contentClassName="flex flex-col gap-2"
        >
          <span>
            <strong className="font-semibold">{t.closedReserves}</strong>{" "}
            {t.closedReservesBody}
          </span>
          {/* Where the closure is reopened (audit des parcours du 29/11). */}
          <span>
            <ViewLink
              href={distributionStepHref(
                ctx.project.id,
                "closure",
                ctx.releaseId,
              )}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ButtonRoll>{t.toClosure}</ButtonRoll>
            </ViewLink>
          </span>
        </ToneCallout>
      ) : (
        done && (
          <ToneCallout tone="success">
            <strong className="font-semibold">{t.done}</strong> {t.doneBody}
          </ToneCallout>
        )
      )}
    </div>
  );
}
