"use client";

import { actionFacts } from "@/components/projects/release-plans/actions-form";
import {
  caption,
  releaseTone,
  secondary,
} from "@/components/projects/release-plans/plan-classes";
import { PageSection } from "@/components/shell/page-section";
import { EMPTY_CELL } from "@/components/ui/data-table";
import { FactList } from "@/components/ui/fact-list";
import { StatusBadge } from "@/components/ui/status-badge";
import { collectiveReleases } from "@/lib/i18n/fr/collective-releases";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import type { PlanAction } from "@/lib/projects/title-plan/build";
import type {
  PlanVisual,
  TitlePlanDetail,
} from "@/lib/projects/title-plan/queries";
import { formatShortDate } from "@/lib/release/format";
import { cn } from "@/lib/utils";

const fr = { collectiveReleases, titleReleasePlans };
const t = fr.titleReleasePlans;
const s = t.sections;

type Ctx = { plan: TitlePlanDetail };

/** What the document will say, for whoever does not write the plan, and for
 * everyone once it is archived: the same parts as the form, to read. */
export function PlanRead({ plan }: Ctx) {
  return (
    <>
      <ReleaseRead plan={plan} />
      <IntentRead plan={plan} />
      <PhasesRead plan={plan} />
      <ActionsRead plan={plan} />
    </>
  );
}

const visualOf = (plan: TitlePlanDetail, key: string | null | undefined) =>
  key ? plan.visuals.find((v) => v.key === key) : undefined;

/** The image picked for a placement or the listening link, small. */
function Thumb({ visual }: { visual: PlanVisual | undefined }) {
  return visual ? (
    // eslint-disable-next-line @next/next/no-img-element -- signed URL
    <img
      src={visual.previewUrl}
      alt=""
      className="size-6 shrink-0 rounded bg-muted object-cover"
    />
  ) : null;
}

function ReleaseRead({ plan }: Ctx) {
  const r = s.release;
  const cover = visualOf(plan, plan.config.cover ?? plan.defaultCover);
  const date = plan.release.date ? formatShortDate(plan.release.date) : null;
  const listening = plan.config.listeningUrl || null;
  return (
    <PageSection id="plan-release" title={r.title} card>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex shrink-0 flex-col gap-1.5">
          <span className="text-xs text-muted-foreground">{r.cover}</span>
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element -- signed URL
            <img
              src={cover.previewUrl}
              alt={cover.name}
              className="size-28 rounded-xl bg-muted object-cover"
            />
          ) : (
            <p className={cn(caption, "max-w-56")}>{r.noCover}</p>
          )}
        </div>
        <FactList
          className="min-w-0 flex-1"
          emptyLabel={EMPTY_CELL}
          facts={[
            { label: r.mainArtist, value: plan.artist.name || null },
            {
              label: r.guests,
              value: (
                <span className="flex flex-col gap-0.5">
                  <span>
                    {plan.guests.length ? plan.guests.join(", ") : r.noGuest}
                  </span>
                  {plan.pending.length > 0 && (
                    <span className={cn(caption, "font-normal")}>
                      {r.notConfirmed(
                        plan.pending.map((p) => p.name).join(", "),
                      )}
                    </span>
                  )}
                </span>
              ),
            },
            {
              label: r.date,
              value: (
                <span className="flex flex-col gap-0.5">
                  <span className={cn(!date && secondary)}>
                    {date ?? r.noDate}
                  </span>
                  {!plan.release.single && (
                    <span className={cn(caption, "font-normal")}>
                      {r.withCompilation}
                    </span>
                  )}
                </span>
              ),
            },
            {
              label: r.distribution,
              value: plan.release.state ? (
                <StatusBadge tone={releaseTone[plan.release.state]} size="sm">
                  {fr.collectiveReleases.states[plan.release.state]}
                </StatusBadge>
              ) : (
                <span className={secondary}>{r.noRelease}</span>
              ),
            },
            {
              label: r.platforms,
              value: plan.config.platforms?.length ? (
                plan.config.platforms.join(", ")
              ) : (
                <span className={secondary}>{r.noPlatform}</span>
              ),
            },
            {
              label: r.placements,
              value: plan.config.placements?.length ? (
                <span className="flex flex-col gap-1">
                  {plan.config.placements.map((p) => (
                    <span key={p.id} className="flex items-center gap-2">
                      <Thumb visual={visualOf(plan, p.visual)} />
                      <span>{p.label}</span>
                    </span>
                  ))}
                </span>
              ) : (
                <span className={secondary}>{r.noPlacement}</span>
              ),
            },
            {
              label: r.listening,
              value: listening ? (
                <span className="flex items-center gap-2">
                  <Thumb visual={visualOf(plan, plan.config.listeningVisual)} />
                  <a
                    href={listening}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 break-all underline underline-offset-2"
                  >
                    {listening}
                  </a>
                </span>
              ) : (
                <span className={secondary}>{r.noListening}</span>
              ),
            },
          ]}
        />
      </div>
    </PageSection>
  );
}

function IntentRead({ plan }: Ctx) {
  const i = s.intent;
  const fact = (key: "objective" | "audience" | "message") => {
    const own = plan.config[key];
    const fallback = plan.strategy[key];
    if (own) return { label: i[key], value: own };
    if (fallback)
      return {
        label: i[key],
        value: (
          <span className="flex flex-col gap-0.5">
            <span>{fallback}</span>
            <span className={cn(caption, "font-normal")}>{i.fromStrategy}</span>
          </span>
        ),
      };
    return { label: i[key], value: null };
  };
  return (
    <PageSection id="plan-intent" title={i.title} card>
      <FactList
        emptyLabel={i.empty}
        facts={[
          fact("objective"),
          fact("audience"),
          fact("message"),
          {
            label: `${i.priority} · ${i.internal}`,
            value: plan.config.priority
              ? t.priorities[plan.config.priority]
              : null,
          },
        ]}
      />
    </PageSection>
  );
}

function PhasesRead({ plan }: Ctx) {
  const p = s.phases;
  const phases = plan.config.phases ?? [];
  return (
    <PageSection id="plan-phases" title={p.title} card>
      {phases.length === 0 ? (
        <p className={caption}>{p.empty}</p>
      ) : (
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {phases.map((phase, index) => (
            <li key={phase.id} className="flex flex-col gap-1">
              <span className="font-medium">{`${index + 1}. ${phase.name}`}</span>
              {phase.text && (
                <span className={cn("text-sm whitespace-pre-line", secondary)}>
                  {phase.text}
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
    </PageSection>
  );
}

function ActionsRead({ plan }: Ctx) {
  const a = s.actions;
  const dedicated = plan.actions.filter((x) => x.dedicated);
  const global = plan.actions.filter((x) => !x.dedicated);
  return (
    <PageSection id="plan-actions" title={a.title} card>
      <div className="flex flex-col gap-5">
        <ActionGroup
          title={a.dedicated}
          empty={a.noDedicated}
          actions={dedicated}
          plan={plan}
        />
        <ActionGroup
          title={a.global}
          empty={a.noGlobal}
          actions={global}
          plan={plan}
        />
      </div>
    </PageSection>
  );
}

function ActionGroup({
  title,
  empty,
  actions,
  plan,
}: Ctx & { title: string; empty: string; actions: PlanAction[] }) {
  const a = s.actions;
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">{title}</h3>
      {actions.length === 0 ? (
        <p className={caption}>{empty}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {actions.map((action) => {
            const choice = plan.config.actions?.[action.key];
            const inDoc = choice?.include !== false;
            const badge = (
              <StatusBadge tone={inDoc ? "info" : "neutral"} size="sm">
                {inDoc ? a.inDocument : a.outOfDocument}
              </StatusBadge>
            );
            return (
              <li
                key={action.key}
                className="flex items-start justify-between gap-3 rounded-xl border border-border px-3 py-2.5 modern:py-3"
              >
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="break-words">{action.title}</span>
                  <span className={caption}>
                    {actionFacts(action, plan.members)}
                  </span>
                  {/* On a phone, the badge under the facts. */}
                  <span className="mt-1 sm:hidden">{badge}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  <span className="hidden sm:inline-flex">{badge}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
