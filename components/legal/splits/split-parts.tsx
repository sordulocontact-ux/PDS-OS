"use client";

import { FieldError } from "@/components/auth/form-message";
import { FromDealBadge } from "@/components/legal/splits/from-deal-badge";
import { Input } from "@/components/ui/input";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import {
  pointsOf,
  publishersOf,
  totalOf,
  type DraftErrors,
  type SplitDraft,
} from "@/lib/legal/splits/draft";
import { FULL, formatShare } from "@/lib/legal/splits/shares";
import { cn } from "@/lib/utils";

const fr = { legalSplits };

const rowClass =
  "grid grid-cols-[minmax(0,1fr)_8rem] items-start gap-3 border-b border-[color:var(--border-hairline)] px-3.5 py-2.75 modern:px-4 modern:py-3";

type Row = {
  id: string;
  name: string;
  detail: string | null;
  value: string;
  error?: string;
  // « Issu du deal »: the line came from the artist's deal.
  fromDeal?: boolean;
  set: (v: string) => void;
};

function PartRows({ rows }: { rows: Row[] }) {
  const t = fr.legalSplits.editor;
  return rows.map((row) => (
    <div key={row.id} className={rowClass}>
      <span className="flex min-w-0 flex-col gap-0.5 pt-2">
        <label htmlFor={row.id} className="font-semibold break-words">
          {row.name}
        </label>
        {row.detail && (
          <span className="text-caption text-muted-foreground">
            {row.detail}
          </span>
        )}
        {row.fromDeal && <FromDealBadge />}
        {row.error && (
          <FieldError id={`${row.id}-error`}>{row.error}</FieldError>
        )}
      </span>
      <div className="relative">
        <Input
          id={row.id}
          name={row.id}
          aria-required
          aria-invalid={row.error ? true : undefined}
          aria-describedby={row.error ? `${row.id}-error` : undefined}
          inputMode="decimal"
          placeholder={t.sharePlaceholder}
          className="h-10 pr-9 text-right text-base tabular-nums md:text-sm"
          value={row.value}
          onChange={(event) => row.set(event.target.value)}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground"
        >
          %
        </span>
      </div>
    </div>
  ));
}

/** The total of every part (creators and publishers): what is left to give
 * under 100 %, refused above. */
function SplitTotal({
  draft,
  error,
  id,
}: {
  draft: SplitDraft;
  error?: string | null;
  id: string;
}) {
  const t = fr.legalSplits.editor;
  const total = totalOf(draft);
  return (
    <div className="flex flex-col gap-1 px-3.5 py-2.75 modern:px-4 modern:py-3">
      <span
        aria-live="polite"
        className={cn(
          "self-end font-semibold tabular-nums",
          // Red only once a saving was tried (PRINCIPES 7, audit G3).
          total > FULL && error && "text-error",
        )}
      >
        {total === FULL ? t.totalOk : t.total(formatShare(total))}
      </span>
      {/* Under 100 %: saved as a draft, what is left said (spec PDS, § 5). */}
      {total > 0 && total < FULL && (
        <span className="self-end text-[length:var(--type-body-sm)] text-[color:var(--text-secondary)] tabular-nums">
          {t.remaining(pointsOf(FULL - total))}
        </span>
      )}
      {error && <FieldError id={id}>{error}</FieldError>}
    </div>
  );
}

const frame =
  "flex flex-col overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card";

/** « Quelle part proposez-vous à chacun ? » (JUR-01): one part per
 * creator, typed by a person — empty at first, PO never proposes one —
 * and the total, exactly 100 % (said under the publishers' parts instead,
 * once they are asked). */
export function SplitParts({
  draft,
  errors,
  onCreator,
}: {
  draft: SplitDraft;
  errors: DraftErrors | null;
  onCreator: (key: number, share: string) => void;
}) {
  const t = fr.legalSplits.editor;
  return (
    <div className={frame}>
      <PartRows
        rows={draft.creators.map((c) => ({
          id: `share-${c.key}`,
          name: c.name || t.thisCreator,
          detail: c.role ? fr.legalSplits.roles[c.role] : null,
          value: c.share,
          error: errors?.creators[c.key]?.share,
          fromDeal: c.fromDeal,
          set: (v: string) => onCreator(c.key, v),
        }))}
      />
      {/* Said once: after the publishers' parts when they are asked. */}
      {publishersOf(draft.creators).length === 0 && (
        <SplitTotal
          draft={draft}
          error={errors?.total}
          id="split-total-error"
        />
      )}
    </div>
  );
}

/** The part of each publisher that follows from who publishes whom,
 * asked after the editors: part of the same 100 %. */
export function SplitPublisherParts({
  draft,
  errors,
  onPublisher,
}: {
  draft: SplitDraft;
  errors: DraftErrors | null;
  onPublisher: (key: string, share: string) => void;
}) {
  const t = fr.legalSplits.editor;
  const names = new Map(draft.creators.map((c) => [c.key, c.name]));
  const publishers = publishersOf(draft.creators);
  if (publishers.length === 0) return null;
  return (
    <div className={frame}>
      <PartRows
        rows={publishers.map((p) => ({
          id: `share-${p.key}`,
          name: p.name,
          detail: t.represents(p.represents.map((k) => names.get(k) ?? "")),
          value: draft.publisherShares[p.key] ?? "",
          error: errors?.publishers[p.key],
          fromDeal: draft.publishersFromDeal.includes(p.key),
          set: (v: string) => onPublisher(p.key, v),
        }))}
      />
      <SplitTotal draft={draft} error={errors?.total} id="split-total-error" />
    </div>
  );
}
