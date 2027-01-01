"use client";

import Link from "next/link";

import { caption } from "@/components/projects/release-plans/plan-classes";
import { PhaseStrip } from "@/components/ui/phase-strip";
import { ToneCallout } from "@/components/ui/tone-callout";
import { routes } from "@/lib/auth/redirects";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import {
  hasChanges,
  statusStep,
  TITLE_PLAN_STATUSES,
} from "@/lib/projects/title-plan/model";
import type { TitlePlanDetail } from "@/lib/projects/title-plan/queries";
import { cn } from "@/lib/utils";

const t = titleReleasePlans;

/** Where the plan stands: its six statuses, what the next one asks, and the
 * actions changed since its latest version. */
export function StatusHead({
  plan,
  projectId,
}: {
  plan: TitlePlanDetail;
  projectId: string;
}) {
  const steps = TITLE_PLAN_STATUSES.filter((x) => x !== "archived").map(
    (x) => t.statuses[x],
  );
  const archived = plan.status === "archived";
  const latest = plan.versions[0];
  const changes =
    plan.changes && hasChanges(plan.changes) ? plan.changes : null;
  return (
    <div className="flex flex-col gap-3">
      {!archived && (
        <>
          {/* Six names fit from 640 px; on a phone, the segments and the
          current status after them. */}
          <PhaseStrip
            big
            className="hidden sm:flex"
            phases={steps}
            current={statusStep(plan.status)}
            label={`${t.page.steps} : ${t.statuses[plan.status]}`}
          />
          <PhaseStrip
            className="sm:hidden"
            phases={steps}
            current={statusStep(plan.status)}
            label={t.statuses[plan.status]}
          />
        </>
      )}
      {archived ? (
        <ToneCallout tone="neutral">
          {t.archivedBecause[plan.archivedReason ?? "closed"]}
        </ToneCallout>
      ) : (
        <p className={cn(caption, "text-[color:var(--text-secondary)]")}>
          {plan.status === "draft" && plan.release.date
            ? t.draftWithDate
            : t.statusHints[plan.status]}
          {plan.status === "draft" && !plan.release.date && (
            <>
              {" "}
              {t.noDateHint}{" "}
              <Link
                href={routes.projectReleases(projectId)}
                className="underline underline-offset-2"
              >
                {t.noDateLink}
              </Link>
            </>
          )}
        </p>
      )}
      {!plan.canEdit && !archived && <p className={caption}>{t.readOnly}</p>}
      {changes && latest && !archived && (
        <ToneCallout
          tone="warning"
          as="div"
          contentClassName="flex flex-col gap-1"
        >
          <p className="font-medium">{t.signal.title(latest.version)}</p>
          {changes.added.length > 0 && (
            <p>{t.signal.added(changes.added.join(", "))}</p>
          )}
          {changes.removed.length > 0 && (
            <p>{t.signal.removed(changes.removed.join(", "))}</p>
          )}
          {changes.changed.length > 0 && (
            <p>{t.signal.changed(changes.changed.join(", "))}</p>
          )}
          <p>{t.signal.body}</p>
        </ToneCallout>
      )}
    </div>
  );
}
