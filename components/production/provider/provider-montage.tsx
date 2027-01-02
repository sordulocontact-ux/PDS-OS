import {
  FileTile,
  fileTilesClass,
  hostOf,
  shortUrl,
} from "@/components/production/montage/file-tile";
import { Fold } from "@/components/ui/fold";
import { productionMontage } from "@/lib/i18n/fr/production-montage";
import { montageReferences, shortDay } from "@/lib/production/post/montage";
import { formatTimecode } from "@/lib/production/post/timecode";
import type { OpenProviderSpace } from "@/lib/production/provider/public";

import { ProviderDeposit } from "./provider-deposit";
import { ProviderSection } from "./provider-section";

const t = productionMontage;
const p = t.page;

const clock = (seconds: number) => formatTimecode(seconds * 1000);

/**
 * The edit on its editor's page (proto « La page Montage », 02/01/2027): one
 * card that says where it stands — to deposit, sent, sent back with its
 * corrections first, validated — with the rushes, the Brief, the references,
 * the word written for them, and one place to deposit.
 */
export function ProviderMontage({
  token,
  space,
  step,
}: {
  token: string;
  space: OpenProviderSpace;
  step: OpenProviderSpace["steps"][number];
}) {
  const latest = space.versions[0] ?? null;
  const request = space.requests.find((r) => r.status !== "treated") ?? null;
  const review =
    latest?.status === "in_review" || latest?.status === "final_review";
  if (space.approved)
    return (
      <ProviderSection title={p.approved}>
        <p className="text-[color:var(--text-secondary)]">{p.approvedBody}</p>
      </ProviderSection>
    );
  if (latest && review)
    return (
      <ProviderSection title={p.sent(latest.number)}>
        <p className="text-[color:var(--text-secondary)]">{p.sentBody}</p>
      </ProviderSection>
    );
  const due = request?.dueOn ?? step.endsOn;
  const rushes = step.accessNote;
  const rushesLink = rushes && /^https:\/\/\S+$/.test(rushes) ? rushes : null;
  const brief = space.brief;
  const references = montageReferences({
    fiche: brief?.references ?? [],
    brief: [],
    own: [],
  }).concat(
    space.references.map((r, i) => ({
      key: `own-${i}`,
      id: null,
      kind: r.url ? "link" : r.fileName ? "file" : "note",
      title: r.title ?? r.fileName,
      url: r.url,
      note: r.note,
    })),
  );
  const count = request?.comments.length ?? 0;
  return (
    <ProviderSection
      title={
        request && count > 0
          ? p.corrections(count, request.versionNumber)
          : p.deposit
      }
      hint={due ? p.due(shortDay(due)) : undefined}
    >
      {request?.message && (
        <p className="whitespace-pre-line">{request.message}</p>
      )}
      {request && count > 0 && (
        <ul className="flex flex-col [&>li+li]:border-t [&>li+li]:border-[color:var(--border-hairline)]">
          {request.comments.map((c, i) => (
            <li key={i} className="flex gap-3 py-2.5">
              <span className="w-14 shrink-0 font-medium tabular-nums">
                {c.timecodeMs === null
                  ? t.watch.general
                  : formatTimecode(c.timecodeMs)}
              </span>
              <span className="min-w-0 break-words whitespace-pre-line">
                {c.body}
              </span>
            </li>
          ))}
        </ul>
      )}
      {step.responsibilities && (
        <blockquote className="rounded-lg bg-[var(--surface-soft)] px-3.5 py-3 whitespace-pre-line">
          {step.responsibilities}
          {space.manager && (
            <span className="block text-body-sm text-[color:var(--text-secondary)]">
              {space.manager}
            </span>
          )}
        </blockquote>
      )}
      {(rushes || references.length > 0) && (
        <ul className={fileTilesClass}>
          {rushes && (
            <FileTile
              kind="folder"
              name={t.files.rushes}
              detail={rushesLink ? hostOf(rushesLink) : rushes}
              href={rushesLink}
            />
          )}
          {references.map((r) => {
            const name =
              r.title ??
              (r.url ? shortUrl(r.url) : (r.note ?? t.files.reference));
            return (
              <FileTile
                key={r.key}
                kind={r.kind}
                name={name}
                detail={[
                  t.files.reference,
                  r.url ? hostOf(r.url) : null,
                  r.note && r.note !== name ? r.note : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                href={r.url}
              />
            );
          })}
        </ul>
      )}
      {brief && <Brief brief={brief} />}
      {space.writable && (
        <ProviderDeposit token={token} number={(latest?.number ?? 0) + 1} />
      )}
    </ProviderSection>
  );
}

/** What the Conception decided, read on the spot: nothing to sign in to. */
function Brief({ brief }: { brief: NonNullable<OpenProviderSpace["brief"]> }) {
  const format = [
    brief.durationMinSeconds !== null
      ? p.duration(
          clock(brief.durationMinSeconds),
          brief.durationMaxSeconds !== null
            ? clock(brief.durationMaxSeconds)
            : null,
        )
      : null,
    brief.ratios.join(", ") || null,
  ]
    .filter(Boolean)
    .join(" · ");
  const rows: [string, string | null][] = [
    [p.concept, brief.concept],
    [p.intention, brief.intention],
    [p.format, format || null],
    [
      p.subtitles,
      brief.subtitles === null ? null : brief.subtitles ? p.yes : p.no,
    ],
    [p.constraints, brief.constraints],
    [p.notes, brief.notes],
  ];
  const filled = rows.filter(([, value]) => value);
  if (filled.length === 0) return null;
  return (
    <Fold summary={p.briefShow}>
      <dl className="flex flex-col gap-3">
        {filled.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-0.5">
            <dt className="text-body-sm text-[color:var(--text-secondary)]">
              {label}
            </dt>
            <dd className="whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
    </Fold>
  );
}
