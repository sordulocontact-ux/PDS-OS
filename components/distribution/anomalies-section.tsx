import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import {
  AnomalyStateButton,
  ReportAnomalyButton,
} from "@/components/distribution/anomaly-forms";
import {
  PrepareNextLink,
  type PrepareNext,
} from "@/components/distribution/dossier/prepare-next-link";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { StatusDot } from "@/components/ui/status-dot";
import { ViewLink } from "@/components/ui/view-link";
import { isOpen, moduleHref, type Anomaly } from "@/lib/distribution/anomalies";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { formatShortDate } from "@/lib/release/format";
import { anomalySeverityTone, anomalyStateTone } from "@/lib/ui/state-tones";
import { formatShortDay } from "@/lib/utils/day";

const fr = { distribution, distributionJourney };

const t = fr.distribution.anomalies;

/**
 * The anomalies as cards (§ 9, CA12; audit du 04/12/2026, lot 8: in the
 * frame anchored at the right of every step, no page apart): what is
 * wrong, how serious, its state, and the module where it is corrected,
 * opened from here — Distribution never corrects. Who reported it and when
 * behind ⓘ. « Signaler une anomalie » first, for who may.
 */
export function AnomaliesSection({
  projectId,
  anomalies,
  platforms,
  masterId,
  releaseId = null,
  uncheckedChecks,
  canCheck,
  prepare = null,
}: {
  projectId: string;
  anomalies: Anomaly[];
  platforms: Array<{ key: string; name: string }>;
  // The release's master when it has only one (anomalyMasterId).
  masterId: string | null;
  // A collective's release (lot 15).
  releaseId?: string | null;
  // Said when nothing was reported while checks remain to do (§ 13).
  uncheckedChecks: number;
  canCheck: boolean;
  // « Préparer la V(n+1) » on each open anomaly (prepareNextOf).
  prepare?: PrepareNext | null;
}) {
  const nameOf = (key: string | null) =>
    key ? (platforms.find((p) => p.key === key)?.name ?? key) : null;
  return (
    <div className="flex flex-col gap-3">
      {canCheck && (
        <span>
          <ReportAnomalyButton projectId={projectId} platforms={platforms} />
        </span>
      )}
      {anomalies.length === 0 ? (
        <p className="text-body-sm text-[color:var(--text-secondary)]">
          {uncheckedChecks > 0 ? t.emptyChecks : t.empty}
        </p>
      ) : (
        anomalies.map((anomaly) => (
          <article
            key={anomaly.id}
            className="flex flex-col gap-2 rounded-xl border border-[color:var(--border-hairline)] bg-card p-4"
          >
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1">
                <b className="font-semibold">{t.kinds[anomaly.kind]}</b>
                <FactSourceHint
                  label={[
                    t.reported(anomaly.reportedBy, formatShortDate(anomaly.reportedAt), anomaly.version),
                    anomaly.stateAt
                      ? `${t.stateLine(t.states[anomaly.state], anomaly.stateBy, formatShortDate(anomaly.stateAt))}${anomaly.stateNote ? ` · « ${anomaly.stateNote} »` : ""}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" — ")}
                />
              </span>
              <span className="flex flex-wrap items-center gap-3">
                <StatusDot tone={anomalySeverityTone[anomaly.severity]} label={t.severities[anomaly.severity]} showLabel />
                <StatusDot tone={anomalyStateTone[anomaly.state]} label={t.states[anomaly.state]} showLabel />
              </span>
            </span>
            <p className="break-words">{anomaly.description}</p>
            {anomaly.action && (
              <p className="text-body-sm text-[color:var(--text-secondary)]">
                {fr.distributionJourney.platforms.anomalyAction(
                  anomaly.action,
                  anomaly.ownerName,
                  anomaly.dueOn ? formatShortDay(anomaly.dueOn, { bare: true }) : null,
                )}
              </p>
            )}
            {anomaly.platform && (
              <p className="text-body-sm text-[color:var(--text-secondary)]">
                {t.platform(nameOf(anomaly.platform) ?? anomaly.platform)}
              </p>
            )}
            <span className="mt-1 flex flex-wrap items-center gap-2">
              <ViewLink
                href={moduleHref(anomaly.module, { projectId, masterId, releaseId })}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <ButtonRoll>{t.correctIn(t.modules[anomaly.module])}</ButtonRoll>
              </ViewLink>
              {prepare && isOpen(anomaly) && <PrepareNextLink next={prepare} />}
              {canCheck && (
                <AnomalyStateButton projectId={projectId} anomalyId={anomaly.id} state={anomaly.state} />
              )}
            </span>
          </article>
        ))
      )}
    </div>
  );
}
