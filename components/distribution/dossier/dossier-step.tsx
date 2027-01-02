import { AskDerogation } from "@/components/distribution/dossier/ask-derogation";
import {
  type CheckLine,
  MarkCoherent,
} from "@/components/distribution/dossier/checks-block";
import { DecideDossier } from "@/components/distribution/dossier/decide-dossier";
import { DerogationForm } from "@/components/distribution/dossier/derogation-form";
import { DerogationNote } from "@/components/distribution/dossier/derogation-note";
import { DossierDocument } from "@/components/distribution/dossier/dossier-document";
import { PrepareNext } from "@/components/distribution/dossier/dossier-gestures";
import type { DossierGap } from "@/components/distribution/dossier/dossier-gaps-list";
import { DossierTryProvider } from "@/components/distribution/dossier/dossier-try";
import { SendDossier } from "@/components/distribution/dossier/send-dossier";
import { ToneCallout } from "@/components/ui/tone-callout";
import { VersionCard } from "@/components/ui/version-card";
import { routes } from "@/lib/auth/redirects";
import { isOpen } from "@/lib/distribution/anomalies";
import { dossierGaps } from "@/lib/distribution/dossier-gaps";
import type { DistributionContext } from "@/lib/distribution/journey-context";
import {
  driftModules,
  snapshotDrift,
  type DriftLine,
} from "@/lib/distribution/validation";
import { distribution } from "@/lib/i18n/fr/distribution";
import { isMarkable, type CheckKey } from "@/lib/distribution/checks";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { legalReadiness } from "@/lib/i18n/fr/legal-readiness";
import { loadDirectionPerson } from "@/lib/master-workflow/journey-context";
import { loadStepTools } from "@/lib/step-tools/queries";
import { LEGAL_READY_KEY } from "@/lib/ui/legal-steps";
import { formatShortInstant } from "@/lib/utils/day";

const fr = { distribution, distributionJourney, legalReadiness };

const t = fr.distributionJourney.dossier;
const k = fr.distributionJourney.checks;

const lines = (drift: DriftLine[]) =>
  drift.map((l) => t.driftLine(l.label, l.before, l.now)).join(" · ");

/**
 * The step « Dossier de livraison » (audit du 04/12/2026, lot 7): the
 * document in cards, the Préparation's blockers and the parameters in it,
 * each check at the foot of its section; then the gesture of the person
 * looking at its foot — send (owner, which confirms the parameters), decide
 * (validator), or prepare the next version once a source changed.
 */
export async function DossierStep({ ctx }: { ctx: DistributionContext }) {
  const v = ctx.view;
  const open = v.open;
  const previous =
    v.versions.find((x) => !open || x.number < open.number) ?? null;
  const number = open?.number ?? (v.versions[0]?.number ?? 0) + 1;
  const validator = ctx.validator?.name ?? fr.distributionJourney.toAppoint;
  const owner = ctx.project.ownerName ?? "—";
  const blockers = v.readiness.blockers;
  const anomalies = ctx.anomalies.filter(isOpen);

  // Since the version replaced or refused: what the next one changes.
  const sinceLines =
    !open && previous?.snapshot
      ? snapshotDrift(previous.snapshot.sections, v.sections)
      : [];
  const sincePrevious =
    !open && (previous?.supersededAt || previous?.status === "rejected");
  const fromOrchard = previous
    ? anomalies.find((a) => a.fromDistributor && a.version === previous.number)
    : undefined;
  const change =
    open?.status === "approved" && v.drift.length > 0
      ? {
          tone: "warning" as const,
          text: t.driftApproved(open.number, lines(v.drift)),
        }
      : sincePrevious && sinceLines.length > 0
        ? {
            tone: "info" as const,
            text: t.driftSince(previous.number, lines(sinceLines)),
          }
        : !open && previous?.supersededAt && fromOrchard
          ? { tone: "warning" as const, text: t.nothingSince(previous.number) }
          : null;

  const checks: CheckLine[] = v.checks.map((c) => ({
    key: c.key,
    result: c.result,
    note: c.note,
    by:
      c.checkedByName && c.checkedAt
        ? k.by(
            c.checkedByName,
            formatShortInstant(c.checkedAt),
            c.version ?? null,
          )
        : null,
    computed: c.computed,
  }));
  const gate = v.gate;
  const d = fr.distributionJourney.derogation;
  // Whom the owner asks a derogation, and whether it is asked already (an
  // open blocker of the Dossier carrying the request, D-B2).
  const asking =
    !open &&
    v.canEdit &&
    !v.canDerogate &&
    gate.derogable.length > 0 &&
    !gate.derogated;
  const granting =
    !open && v.canDerogate && gate.derogable.length > 0 && !gate.derogated;
  const [direction, tools] = asking
    ? await Promise.all([loadDirectionPerson(), loadStepTools(ctx.project.id)])
    : granting
      ? [null, await loadStepTools(ctx.project.id)]
      : [null, null];
  const asked = (tools?.blockers ?? []).some(
    (b) =>
      !b.lifted &&
      b.module === "distribution" &&
      b.stepKey === "dossier" &&
      b.subjectId === (ctx.releaseId ?? null) &&
      b.nextAction === d.request.nextAction,
  );

  const edit = !open && v.canEdit;
  const legal = ctx.legal;
  const gaps = edit
    ? dossierGaps({
        blockers,
        checks: v.checks,
        params: ctx.paramsData,
        checksWaived: Boolean(
          gate.derogated && v.derogation?.scope.includes("checks"),
        ),
      })
    : {};
  // One count of what this dossier lacks, each line named, with its gesture.
  const names = Object.fromEntries(
    Object.keys(gaps).map((key): [string, Omit<DossierGap, "key">] => {
      const [kind, name] = [
        key.slice(0, key.indexOf(":")),
        key.slice(key.indexOf(":") + 1),
      ];
      if (kind === "check") {
        const check = checks.find((c) => c.key === name);
        return [
          key,
          {
            label: fr.distribution.checks.items[name as CheckKey].label,
            check:
              check && v.canCheck && isMarkable(check) ? check.key : undefined,
          },
        ];
      }
      if (kind === "param")
        return [
          key,
          {
            label:
              fr.distributionJourney.params.labels[
                name as keyof typeof fr.distributionJourney.params.labels
              ],
          },
        ];
      const item = blockers.find((b) => b.key === name);
      return [
        key,
        {
          label: [item?.label, item?.subject].filter(Boolean).join(" · "),
          href: item?.href,
          fill: v.canEdit ? item?.fill : undefined,
          waive: item?.waivable,
        },
      ];
    }),
  );
  const document = (
    <DossierDocument
      projectId={ctx.project.id}
      projectTitle={ctx.project.title}
      number={number}
      stateLine={
        !open
          ? t.preparing
          : open.status === "pending"
            ? t.submittedLine(
                formatShortInstant(open.submittedAt),
                open.submittedBy,
                open.validatorName,
              )
            : t.approvedLine(
                formatShortInstant(open.decidedAt ?? open.submittedAt),
                open.decidedBy,
              )
      }
      pill={
        !open
          ? { tone: "neutral", label: t.pills.preparing }
          : open.status === "pending"
            ? { tone: "warning", label: t.pills.pending }
            : { tone: "success", label: t.pills.approved }
      }
      sections={open?.snapshot?.sections ?? v.sections}
      edit={edit}
      live={!open}
      fields={{
        items: v.readiness.items,
        blockers: new Set(open ? [] : blockers.map((b) => b.key)),
        canGo: v.canEdit,
        params: edit ? ctx.paramsData : { ...ctx.paramsData, canEdit: false },
        releaseSource: ctx.dates.release?.source ?? null,
      }}
      checks={checks}
      // The validator records the checks left while the version waits.
      checksEditable={
        (!open && v.canCheck) || (open?.status === "pending" && v.canDecide)
      }
      coverFromTitle={ctx.paramsData.coverFromTitle}
      validatorName={open?.validatorName ?? ctx.validator?.name ?? null}
      // A collective's release reads its own contracts (its « Contrats »
      // line), never the whole project's count.
      legal={
        ctx.release
          ? null
          : {
              value:
                legal.allowed && legal.readiness
                  ? legal.readiness.verdict === "no"
                    ? fr.legalReadiness.verdictBody.no(
                        legal.readiness.blocking.length,
                      )
                    : fr.legalReadiness.verdictBody[legal.readiness.verdict]
                  : fr.distributionJourney.legalReady.restricted,
              source: ctx.legalReady.source ?? null,
              done: ctx.legalReady.done,
              href: legal.allowed
                ? routes.projectLegalStep(ctx.project.id, LEGAL_READY_KEY)
                : null,
            }
      }
      change={change}
      failed={!open && v.sources.failed}
    />
  );

  return (
    <DossierTryProvider missing={gaps}>
      <div className="flex flex-col gap-4">
        {/* Who is awaited is said once, by the step (StepPanel), never
            again here (audit du 04/12/2026, D-G5). */}
        {open?.derogation && (
          <DerogationNote
            derogation={open.derogation}
            head={d.onVersion(open.number)}
          />
        )}
        {document}
        {open?.status === "approved" &&
          v.canEdit &&
          (v.drift.length > 0 ? (
            <section className="flex flex-col gap-2.5 modern:gap-2">
              <h3 className="text-[length:var(--type-body-md)] font-semibold">
                {t.prepareTitle(number + 1)}
              </h3>
              <PrepareNext
                projectId={ctx.project.id}
                number={number + 1}
                proposal={lines(v.drift)}
                modules={driftModules(v.drift)}
              />
            </section>
          ) : anomalies.length > 0 ? (
            <VersionCard
              title={t.prepareTitle(number + 1)}
              meta={t.openAnomalies(anomalies.length)}
            >
              <PrepareNext
                projectId={ctx.project.id}
                number={number + 1}
                proposal=""
                modules={[...new Set(anomalies.map((x) => x.module))]}
              />
            </VersionCard>
          ) : null)}
        {!open && v.derogation && (
          <DerogationNote
            derogation={v.derogation}
            revoke={v.canDerogate ? ctx.project.id : undefined}
          />
        )}
        {!open &&
          v.canDerogate &&
          gate.derogable.length > 0 &&
          !gate.derogated && (
            <DerogationForm
              projectId={ctx.project.id}
              blocking={gate.derogable.map((x) => x.scope)}
              asked={asked}
            />
          )}
        {edit && (
          <>
            {/* What only the direction can let through, said quietly before
                the sending (red only after a try: D-G4). */}
            {/* The checks not recorded are said on their own lines. */}
            {gate.derogable.some((x) => x.scope !== "checks") && (
              <ToneCallout
                tone="neutral"
                as="div"
                contentClassName="flex flex-col gap-1"
              >
                {gate.derogable
                  .filter((x) => x.scope !== "checks")
                  .map((x) => (
                    <span key={x.scope}>{x.text}</span>
                  ))}
                {gate.derogated && (
                  <span>{t.derogated(v.derogation?.grantedBy ?? null)}</span>
                )}
              </ToneCallout>
            )}
            <MarkCoherent projectId={ctx.project.id} checks={checks} />
            <SendDossier
              projectId={ctx.project.id}
              number={number}
              validator={validator}
              names={names}
              titleId={ctx.release?.titleId ?? null}
              // Before a try, only for what the owner cannot do herself.
              besideAlways={
                asked || gate.derogable.some((x) => x.scope !== "checks")
              }
              beside={
                asking && direction ? (
                  <AskDerogation
                    projectId={ctx.project.id}
                    releaseId={ctx.releaseId ?? null}
                    scopes={gate.derogable.map((x) => x.scope)}
                    direction={direction.name}
                    asked={asked}
                  />
                ) : undefined
              }
            />
          </>
        )}
        {open?.status === "pending" && v.canDecide && (
          <>
            {checks.some((x) => x.result === "unchecked") &&
              !open.derogation?.scope.includes("checks") && (
                <ToneCallout tone="warning">
                  {t.checksBeforeApproval(
                    checks.filter((x) => x.result === "unchecked").length,
                  )}
                </ToneCallout>
              )}
            {/* No explanation banners (« Pas encore connu : l'UPC… », « En
                validant, Lina pourra… »: audit du 04/12/2026, D-G11). */}
            <DecideDossier
              projectId={ctx.project.id}
              versionId={open.id}
              number={open.number}
              owner={owner}
            />
          </>
        )}
        <PreviousVersions ctx={ctx} current={number} />
      </div>
    </DossierTryProvider>
  );
}

function PreviousVersions({
  ctx,
  current,
}: {
  ctx: DistributionContext;
  current: number;
}) {
  const old = ctx.view.versions.filter((x) => x.number < current);
  if (old.length === 0) return null;
  return (
    <VersionCard title={t.versions} meta={old.length}>
      <ul className="flex flex-col gap-1.5 text-[length:var(--type-body-sm)]">
        {old.map((x) => {
          const status = x.supersededAt ? "superseded" : x.status;
          const at = x.supersededAt ?? x.decidedAt;
          return (
            <li key={x.id}>
              <b className="font-semibold">V{x.number}</b>
              {` · ${t.versionStatus[status]} · ${formatShortInstant(x.submittedAt)}`}
              {at && status !== "pending"
                ? t.versionDecided(
                    t.verbs[status],
                    formatShortInstant(at),
                    x.decidedBy,
                    x.note,
                  )
                : ""}
            </li>
          );
        })}
      </ul>
    </VersionCard>
  );
}

/** The reason that comes back in head of the owner's step (rule 6): the
 * validator's refusal, or The Orchard's corrections as declared. */
export function dossierReturn(ctx: DistributionContext) {
  const v = ctx.view;
  if (v.open) return null;
  const latest = v.versions[0];
  if (!latest) return null;
  if (latest.status === "rejected" && latest.note)
    return {
      by: latest.decidedBy ?? "—",
      outcome: t.returnedOutcome,
      note: latest.note,
      modules: latest.refusalModules,
    };
  const from = ctx.anomalies.find(
    (a) => isOpen(a) && a.fromDistributor && a.version === latest.number,
  );
  return from
    ? {
        by: fr.distributionJourney.distributor,
        outcome: t.distributorReturn(from.reportedBy ?? "—"),
        note: from.description,
        modules: [from.module],
      }
    : null;
}
