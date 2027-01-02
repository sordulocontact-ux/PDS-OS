"use client";

import { useState, type ReactNode } from "react";

import { WatchVersion } from "@/components/production/montage/watch-version";
import { Button, buttonVariants, ButtonRoll } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ViewLink } from "@/components/ui/view-link";
import { productionMontage } from "@/lib/i18n/fr/production-montage";
import { shortDay } from "@/lib/production/post/montage";
import { isUnderReview } from "@/lib/production/post/rules";
import type { PostVersion } from "@/lib/production/post/types";

const t = productionMontage;

/**
 * The versions deposited, the latest shown, an earlier one from « V1 | V2 »:
 * to watch and decide, sent back (who is awaited, `next`: the editor's link
 * and the deposit), or validated, with the way to the delivery.
 */
export function MontageVersions({
  projectId,
  versions,
  editor,
  canReview,
  reviewers,
  viewer,
  deliveryHref,
  next,
}: {
  projectId: string;
  // Newest first, without drafts.
  versions: PostVersion[];
  editor: string | null;
  canReview: boolean;
  reviewers: string[];
  viewer: string | null;
  deliveryHref: string;
  // Under the title once the latest was sent back.
  next: ReactNode;
}) {
  const latest = versions[0];
  const [chosen, setChosen] = useState<string | null>(null);
  const [watching, setWatching] = useState(false);
  const v = versions.find((x) => x.id === chosen) ?? latest;
  const current = v.id === latest.id;
  const review = isUnderReview(v.status) && !v.intApproved;
  const approved = v.status === "approved" || v.intApproved;
  // From the editor's page, nobody of PDS deposited it.
  const depositor =
    v.createdBy === "—" ? (v.author?.name ?? v.createdBy) : v.createdBy;
  const day = (at: string | null) => (at ? shortDay(at) : "");
  const count = v.comments.filter((c) => c.requestId !== null).length;

  const [title, line] = review
    ? [
        t.watch.review(v.number),
        t.watch.depositedBy(depositor, day(v.submittedAt ?? v.createdAt)),
      ]
    : approved
      ? [
          t.approved.title,
          v.decidedBy && t.approved.by(v.number, v.decidedBy, day(v.decidedAt)),
        ]
      : current
        ? [
            t.waiting.next(v.number + 1, editor),
            count > 0
              ? t.corrections.sent(
                  count,
                  day(v.decidedAt),
                  v.request && day(v.request.dueOn),
                )
              : null,
          ]
        : [
            count > 0 ? t.corrections.count(count) : t.corrections.refused,
            v.decidedBy &&
              t.corrections.on(v.number, v.decidedBy, day(v.decidedAt)),
          ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-display-sm font-medium text-balance">{title}</h3>
          {line && (
            <p className="text-body-sm text-[color:var(--text-secondary)]">
              {line}
            </p>
          )}
        </div>
        {versions.length > 1 && (
          <SegmentedControl<string>
            aria-label={t.watch.versions}
            value={v.id}
            onChange={(id) => id && setChosen(id)}
            options={[...versions].reverse().map((x) => ({
              value: x.id,
              label: t.watch.version(x.number),
            }))}
          />
        )}
      </div>

      {v.notes && review && (
        <blockquote className="rounded-lg bg-[var(--surface-soft)] px-3.5 py-3 whitespace-pre-line">
          {v.notes}
          <span className="block text-body-sm text-[color:var(--text-secondary)]">
            {v.author?.name ?? v.createdBy}
          </span>
        </blockquote>
      )}
      {review && !canReview && reviewers.length > 0 && (
        <p className="text-[color:var(--text-secondary)]">
          {(reviewers.length > 1 ? t.watch.reviewersMany : t.watch.reviewers)(
            reviewers.join(", "),
          )}
        </p>
      )}
      {approved && current && (
        <div className="flex flex-wrap gap-2">
          <ViewLink href={deliveryHref} className={buttonVariants()}>
            <ButtonRoll>{t.approved.next}</ButtonRoll>
          </ViewLink>
          <Button variant="outline" onClick={() => setWatching(!watching)}>
            {watching ? t.approved.hide : t.approved.watch}
          </Button>
        </div>
      )}
      {!review && !approved && current && next}
      {(!approved || !current || watching) && (
        <WatchVersion
          key={v.id}
          projectId={projectId}
          version={v}
          decide={review && canReview && current}
          viewer={viewer}
        />
      )}
    </div>
  );
}
