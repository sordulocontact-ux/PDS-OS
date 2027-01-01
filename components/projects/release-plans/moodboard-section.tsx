"use client";

import {
  IconImage,
  IconLink,
  IconPlus,
  IconXmark,
} from "nucleo-sharp-essential";
import { useRef, useState, useTransition } from "react";

import { caption } from "@/components/projects/release-plans/plan-classes";
import { PlanDialog } from "@/components/projects/release-plans/plan-dialog";
import { usePlanDraft } from "@/components/projects/release-plans/plan-draft";
import { LinkForm } from "@/components/projects/release-plans/plan-forms";
import { PageSection } from "@/components/shell/page-section";
import { Button } from "@/components/ui/button";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "@/components/ui/toast";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import type { PlanVisual } from "@/lib/projects/title-plan/queries";
import type { Visual } from "@/lib/strategy/documents/release-plan-model";
import { uploadDocumentVisual } from "@/lib/strategy/documents/upload-visual";

const t = titleReleasePlans;
const m = t.sections.moodboard;

/** « Moodboard et assets »: the plan's images and the team's links. */
export function MoodboardSection({
  editable,
  organizationId,
}: {
  editable: boolean;
  organizationId: string | null;
}) {
  const { projectId, plan, config, write, run } = usePlanDraft();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, startUpload] = useTransition();
  const [linkOpen, setLinkOpen] = useState(false);
  const cover = config.cover ?? plan.defaultCover;
  const groups = ["cover", "artist", "project", "uploads"] as const;
  return (
    <PageSection id="plan-moodboard" title={m.title} card>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-medium">{m.images}</h3>
            {editable && organizationId && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={uploading}
                  onClick={() => input.current?.click()}
                >
                  <IconImage aria-hidden />
                  {uploading ? m.uploading : m.add}
                </Button>
                <input
                  ref={input}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden
                  onChange={(event) => {
                    const files = [...(event.currentTarget.files ?? [])];
                    event.currentTarget.value = "";
                    if (files.length === 0) return;
                    startUpload(async () => {
                      // One after the other; a file refused says why and
                      // the others still go.
                      const added: Visual[] = [];
                      for (const file of files) {
                        const result = await uploadDocumentVisual({
                          organizationId,
                          projectId,
                          file,
                        });
                        if (!result.ok)
                          toast.error(`${file.name} : ${result.error}`);
                        else added.push(result.visual);
                      }
                      if (added.length === 0) return;
                      const saved = await write((now) => ({
                        visuals: [...(now.visuals ?? []), ...added].slice(-40),
                      }));
                      if (!saved.ok) return void toast.error(saved.error);
                      toast.success(m.added(added.length));
                    });
                  }}
                />
              </>
            )}
          </div>
          {plan.visuals.length === 0 ? (
            <p className={caption}>{m.noImage}</p>
          ) : (
            groups.map((group) => {
              const list = plan.visuals.filter((v) => v.group === group);
              if (list.length === 0) return null;
              return (
                <div key={group} className="flex flex-col gap-2">
                  <span className={caption}>{m.groups[group]}</span>
                  <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
                    {list.map((visual) => (
                      <VisualCard
                        key={visual.key}
                        visual={visual}
                        isCover={visual.key === cover}
                        actions={
                          editable && visual.key !== cover
                            ? [
                                {
                                  key: "cover",
                                  label: m.useAsCover,
                                  icon: IconImage,
                                  onSelect: () =>
                                    run(
                                      () => ({ cover: visual.key }),
                                      m.coverSaved,
                                    ),
                                },
                              ]
                            : []
                        }
                      />
                    ))}
                  </ul>
                </div>
              );
            })
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-medium">{m.links}</h3>
            {editable && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLinkOpen(true)}
              >
                <IconPlus aria-hidden />
                {m.addLink}
              </Button>
            )}
          </div>
          {(config.links ?? []).length === 0 ? (
            <p className={caption}>{m.noLink}</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {(config.links ?? []).map((link) => (
                <li key={link.id} className="flex items-center gap-2">
                  <IconLink
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="min-w-0 truncate underline underline-offset-2"
                  >
                    {link.label}
                  </a>
                  {editable && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={m.removeLink(link.label)}
                      onClick={() =>
                        run(
                          (now) => ({
                            links: (now.links ?? []).filter(
                              (x) => x.id !== link.id,
                            ),
                          }),
                          m.linkRemoved,
                        )
                      }
                    >
                      <IconXmark aria-hidden />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <PlanDialog
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        title={t.forms.link.title}
      >
        <LinkForm onDone={() => setLinkOpen(false)} />
      </PlanDialog>
    </PageSection>
  );
}

function VisualCard({
  visual,
  isCover,
  actions,
}: {
  visual: PlanVisual;
  isCover: boolean;
  actions: RowAction[];
}) {
  return (
    <li className="relative flex flex-col gap-1.5 rounded-2xl border border-border bg-card p-2">
      {/* eslint-disable-next-line @next/next/no-img-element -- signed URL or public bucket */}
      <img
        src={visual.previewUrl}
        alt=""
        loading="lazy"
        className="aspect-square w-full rounded-xl bg-muted object-cover"
      />
      <span className="flex min-w-0 items-center justify-between gap-1">
        <span className="truncate text-[length:var(--type-caption)]">
          {visual.name}
        </span>
        <RowActions label={m.imageActions(visual.name)} actions={actions} />
      </span>
      {isCover && (
        <span className="absolute top-3 left-3">
          <StatusBadge tone="info" size="sm">
            {m.isCover}
          </StatusBadge>
        </span>
      )}
    </li>
  );
}
