import type { ReactNode } from "react";

import { MetricsSection } from "@/components/activations/metrics/metrics-section";
import {
  ResultBanner,
  StepResultProvider,
} from "@/components/shell/module/result-banner";
import { PhaseStrip } from "@/components/ui/phase-strip";
import { BlockerCallout } from "@/components/ui/blocker-callout";
import { ToneCallout } from "@/components/ui/tone-callout";
import type { ActivationFiche } from "@/lib/activations/fiche";
import { isGated, phaseLabel, phaseOf } from "@/lib/activations/phase";
import type { ActivationPeople } from "@/lib/activations/people";
import { readablePlatforms } from "@/lib/activations/stats-links";
import { lastStatusEvent } from "@/lib/activations/status-events";
import type { Access } from "@/lib/auth/access";
import { activationJourney } from "@/lib/i18n/fr/activation-journey";
import { todayInParis } from "@/lib/insights/dates";
import { formatShortDay } from "@/lib/utils/day";

import { ActivationModule } from "./activation-module";
import { Informations } from "./informations";
import { LifeButtons } from "./life-buttons";
import { NowBox } from "./now-box";
import { TrunkNow } from "./trunk-now";

const fr = { activationJourney };

const t = fr.activationJourney;

/**
 * The open activation, on its page (proto actDetail + actBody): why it
 * exists (its title and state head the page: activationPill), the big frieze; then what holds it (a
 * prerequisite, a cancellation), « Maintenant », its module (influence,
 * press, agency) in folded cards, its snapshots, « Informations » folded,
 * « Suspendre » / « Annuler l'activation ».
 */
/** An activation's state beside the page's title, when it is not running. */
export function activationPill(a: ActivationFiche["activation"]) {
  return a.status === "suspended"
    ? { tone: "warning" as const, label: t.detail.pills.suspended }
    : a.status === "cancelled"
      ? { tone: "neutral" as const, label: t.detail.pills.cancelled }
      : isGated(a) || a.status === "blocked"
        ? { tone: "danger" as const, label: t.detail.pills.blocked }
        : undefined;
}

export async function ActivationDetail({
  fiche,
  access,
  people,
  briefVersion,
  part,
  ownModule,
}: {
  fiche: ActivationFiche;
  access: Access;
  people: ActivationPeople;
  briefVersion: number | null;
  // A point that brings its own module and gestures (the playlists, Sacha
  // 07/12/2026): in place of the module, the trunk's gestures and the
  // snapshots; « Informations » and « ⋯ » stay.
  ownModule?: ReactNode;
  // Inside a point of its action's page (Marketing par action, 03/12/2026):
  // no card, no frieze of its own (the action's says it); each point shows
  // its module, « Mesurer » its snapshots too.
  part?: "prepare" | "launch" | "measure";
}) {
  const { activation: a, board, project, canWrite, canValidate } = fiche;
  const projectId = project.id;
  const phase = phaseOf(a);
  const gated = isGated(a);
  const cancelled =
    a.status === "cancelled"
      ? await lastStatusEvent(a.id, "cancelled", people.members)
      : null;
  const open = a.status !== "closed" && a.status !== "cancelled";
  const taskRules = board.data.nextActions
    .filter((n) => n.activation_id === a.id && n.task_id)
    .map((n) => n.origin.replace(/^rule:/, ""));
  const pressSent = board.modules.messages.some(
    (m) =>
      m.activation_id === a.id && m.target_id && m.status === "sent_declared",
  );
  const metrics = board.data.metrics.filter((m) => m.activationId === a.id);
  const readable = readablePlatforms(
    board.data.evidences.filter((e) => e.activationId === a.id),
  );
  const scope = {
    organizationId: access.organizationId ?? "",
    projectId,
    activationId: a.id,
  };
  const trunk = a.actions.find((x) => x.key.startsWith("trunk:"));
  const missing = [
    !a.ownerPersonId ? t.detail.anOwner : null,
    !a.dueOn ? t.detail.aDue : null,
  ].filter(Boolean) as string[];
  // « Maintenant »: under a prerequisite, only the trunk's preparation
  // (designate, due date, resume: lib/activations/journey.ts), shown as
  // Travail says it (audit des parcours du 29/11/2026).
  const now = (
    <NowBox
      projectId={projectId}
      activation={a}
      gesture={
        trunk?.who.viewer && (
          <TrunkNow
            projectId={projectId}
            activation={a}
            people={people}
            evidences={board.data.evidences}
            pressSent={pressSent}
          />
        )
      }
      taskRules={taskRules}
      showTools={canWrite || Boolean(a.actions[0]?.who.viewer)}
    />
  );

  return (
    // Its title and state are the page's (ActivationPageView, Sacha
    // 10/11/2026): the card opens on why it exists.
    <section
      aria-label={a.title}
      className={
        part
          ? "flex min-w-0 flex-col gap-4"
          : "flex min-w-0 flex-col gap-4 rounded-2xl border border-[color:var(--border-hairline)] bg-card p-5 md:p-6"
      }
    >
      <StepResultProvider>
        {!part && (
          <>
            <p className="text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]">
              {t.why[a.kind]}
            </p>
            <PhaseStrip
              phases={t.phases}
              current={Math.min(phase, t.phases.length)}
              label={t.phaseAria(phaseLabel(a))}
              big
            />
          </>
        )}
        <ResultBanner />
        {gated ? (
          <>
            {/* What it waits for, each with where it is lifted. */}
            <BlockerCallout
              title={t.detail.waitsTitle}
              blockers={a.waitsForItems.map((x) => ({
                text: x.label,
                href: x.href,
              }))}
            />
            {now}
          </>
        ) : (
          <>
            {a.status === "cancelled" && (
              <ToneCallout tone="neutral">
                {cancelled?.by
                  ? t.detail.cancelled(
                      cancelled.by,
                      formatShortDay(cancelled.at, { bare: true }),
                      a.statusReason ?? "",
                    )
                  : t.detail.cancelledShort(a.statusReason ?? "")}
              </ToneCallout>
            )}
            {a.status === "blocked" && a.statusReason && (
              <ToneCallout tone="danger">
                {t.detail.blocked(a.statusReason)}
              </ToneCallout>
            )}
            {!part && a.status === "to_prepare" && (
              <p className="text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)]">
                {missing.length > 0
                  ? t.detail.toLaunchMissing(missing.join(t.detail.and))
                  : t.detail.toLaunchReady}
              </p>
            )}
            {/* In a point of its action, no « Maintenant » box (VISION-UX
                § 4): the viewer's trunk gesture comes at the foot of the
                point, after what it prepares (lot 6, 06/12/2026). */}
            {!part && now}
            {/* In « Mesurer » too: its creators, media, coverage and
                payments stay at hand once the campaign is launched (audit
                du parcours Marketing, 04/12/2026, B3). */}
            {ownModule ?? (
              <ActivationModule
                fiche={fiche}
                access={access}
                people={people}
                briefVersion={briefVersion}
                part={part}
              />
            )}
            {!ownModule &&
              (part === "measure" || !part) &&
              (metrics.length > 0 ||
              a.status === "done_declared" ||
              readable.length > 0) && (
              <MetricsSection
                scope={scope}
                metrics={metrics}
                canWrite={canWrite}
                canVerify={canValidate}
                today={todayInParis()}
                title={t.snapshot.listTitle}
                readable={readable}
              />
            )}
          </>
        )}
        <Informations
          fiche={fiche}
          access={access}
          briefVersion={briefVersion}
          // Its own open blocker holds it: unfolded, « Lever » at hand.
          open={gated && a.openBlockerCount > 0}
        />
        {part && !gated && !ownModule && trunk?.who.viewer && (
          <TrunkNow
            projectId={projectId}
            activation={a}
            people={people}
            evidences={board.data.evidences}
            pressSent={pressSent}
          />
        )}
        {open && canWrite && (
          <LifeButtons
            projectId={projectId}
            activationId={a.id}
            title={a.title}
            canSuspend={a.status !== "suspended"}
          />
        )}
      </StepResultProvider>
    </section>
  );
}
