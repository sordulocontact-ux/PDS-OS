"use client";

import { IconEyeOpen, IconXmark } from "nucleo-sharp-essential";
import { useTransition } from "react";

import { IconCopy, IconDownload } from "@/components/icons";
import {
  caption,
  secondary,
} from "@/components/projects/release-plans/plan-classes";
import { PageSection } from "@/components/shell/page-section";
import {
  DataTable,
  DataTableActionsCell,
  DataTableActionsHead,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
  EMPTY_CELL,
} from "@/components/ui/data-table";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "@/components/ui/toast";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { routes } from "@/lib/auth/redirects";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import {
  revokeTitlePlanLink,
  shareTitlePlanVersion,
} from "@/lib/projects/title-plan/actions";
import { SHAREABLE_STATUSES } from "@/lib/projects/title-plan/model";
import type { TitlePlanDetail } from "@/lib/projects/title-plan/queries";
import { planStatusTone } from "@/lib/projects/title-plan/tones";
import { formatDateTime } from "@/lib/release/format";
import { cn } from "@/lib/utils";

const t = titleReleasePlans;
const v = t.sections.versions;

/** « Versions »: each with its document, its link while it is shareable. */
export function VersionsSection({
  projectId,
  plan,
}: {
  projectId: string;
  plan: TitlePlanDetail;
}) {
  const write = useWriteSubmit(undefined, v.revoked);
  const [sharing, startShare] = useTransition();
  const latest = plan.versions[0];
  const shareable = plan.canEdit && SHAREABLE_STATUSES.includes(plan.status);
  return (
    <PageSection id="plan-versions" title={v.title} card>
      <div className="flex flex-col gap-5">
        {plan.versions.length === 0 ? (
          <p className={caption}>{v.empty}</p>
        ) : (
          <DataTable>
            <DataTableHeader>
              <DataTableHead icon="format" fill>
                {v.columns.version}
              </DataTableHead>
              <DataTableHead icon="status" hideBelow="sm" className="w-40">
                {v.columns.status}
              </DataTableHead>
              <DataTableHead icon="person" hideBelow="lg" className="w-40">
                {v.columns.by}
              </DataTableHead>
              <DataTableHead icon="date" hideBelow="lg" className="w-44">
                {v.columns.at}
              </DataTableHead>
              <DataTableActionsHead label={v.columns.actions} />
            </DataTableHeader>
            <DataTableBody>
              {plan.versions.map((version) => {
                const href = routes.titlePlanVersion(projectId, version.id);
                const canShare =
                  shareable && (version.linkLive || version.id === latest?.id);
                const actions: RowAction[] = [
                  {
                    key: "view",
                    label: v.view,
                    icon: IconEyeOpen,
                    onSelect: () => window.open(href, "_blank", "noopener"),
                  },
                  {
                    key: "pdf",
                    label: v.pdf,
                    icon: IconDownload,
                    onSelect: () => {
                      // A download (attachment): the page stays.
                      const link = document.createElement("a");
                      link.href = `${href}?format=pdf`;
                      link.click();
                    },
                  },
                  ...(canShare
                    ? [
                        {
                          key: "share",
                          label: v.share,
                          icon: IconCopy,
                          onSelect: () =>
                            startShare(async () => {
                              const result = await shareTitlePlanVersion(
                                projectId,
                                version.id,
                              );
                              if (!result.ok)
                                return void toast.error(result.error);
                              try {
                                await navigator.clipboard.writeText(result.url);
                                toast.success(v.shared);
                              } catch {
                                toast.message(result.url);
                              }
                            }),
                        },
                      ]
                    : []),
                  ...(plan.canEdit && version.linkLive
                    ? [
                        {
                          key: "revoke",
                          label: v.revoke,
                          icon: IconXmark,
                          onSelect: () =>
                            write.run(() =>
                              revokeTitlePlanLink(projectId, version.id),
                            ),
                        },
                      ]
                    : []),
                ];
                const status = (
                  <StatusBadge tone={planStatusTone[version.status]} size="sm">
                    {t.statuses[version.status]}
                  </StatusBadge>
                );
                return (
                  <DataTableRow key={version.id}>
                    <DataTableCell fill className="whitespace-normal">
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-medium tabular-nums">
                            {t.list.version(version.version)}
                          </span>
                          <span className="sm:hidden">{status}</span>
                          {version.linkLive && (
                            <StatusBadge tone="success" size="sm">
                              {v.linkLive}
                            </StatusBadge>
                          )}
                        </span>
                        {version.note && (
                          <span
                            className={cn("text-sm break-words", secondary)}
                          >
                            {version.note}
                          </span>
                        )}
                        <span className={cn(caption, "lg:hidden")}>
                          {[version.by, formatDateTime(version.at)]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </span>
                    </DataTableCell>
                    <DataTableCell hideBelow="sm" className="w-40">
                      {status}
                    </DataTableCell>
                    <DataTableCell hideBelow="lg" className="w-40">
                      <span className={cn(!version.by && secondary)}>
                        {version.by ?? EMPTY_CELL}
                      </span>
                    </DataTableCell>
                    <DataTableCell hideBelow="lg" className="w-44">
                      {formatDateTime(version.at)}
                    </DataTableCell>
                    <DataTableActionsCell>
                      <RowActions
                        label={v.rowLabel(version.version)}
                        actions={
                          sharing
                            ? actions.filter((a) => a.key !== "share")
                            : actions
                        }
                      />
                    </DataTableActionsCell>
                  </DataTableRow>
                );
              })}
            </DataTableBody>
          </DataTable>
        )}
        {write.error && <p className="text-sm text-error">{write.error}</p>}
      </div>
    </PageSection>
  );
}
