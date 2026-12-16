import { FromDealBadge } from "@/components/legal/splits/from-deal-badge";
import { NewSplitLinkButton } from "@/components/legal/splits/split-actions";
import { SplitBar } from "@/components/legal/splits/split-bar";
import { PersonCard } from "@/components/legal/sons/person-card";
import { SonCardGrid } from "@/components/legal/sons/son-group";
import { journey } from "@/lib/i18n/fr/journey";
import { legal } from "@/lib/i18n/fr/legal";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { pointsOf } from "@/lib/legal/splits/draft";
import type { SplitLine } from "@/lib/legal/splits/queries";
import { reachNote } from "@/lib/legal/splits/send-check";
import { FULL, formatShare, totalUnits } from "@/lib/legal/splits/shares";
import { formatShortDay } from "@/lib/utils/day";

const fr = { journey, legal, legalSplits };

/** Who publishes a creator's share, by the publishers' lines. */
function publisherOf(lines: SplitLine[], position: number): string | null {
  const t = fr.legal.panels.split;
  if (lines[position - 1]?.role === "publisher") return null;
  const by = lines.find(
    (l) => l.role === "publisher" && l.represents?.includes(position),
  );
  return by ? t.publishedBy(by.name) : t.noPublisher;
}

/** A line's answer, in words, and whether it is the alarm (a dispute). */
function answerOf(line: SplitLine, sent: boolean) {
  const t = fr.legal.panels.split;
  const c = line.confirmation;
  if (line.house) return { text: t.houseLine, alarm: false };
  if (c.state === "confirmed")
    return {
      text: c.at
        ? t.confirmedOn(formatShortDay(new Date(c.at), { bare: true }))
        : t.confirmed,
      alarm: false,
    };
  if (c.state === "disputed")
    return { text: t.disputedBy(c.comment ?? ""), alarm: true };
  if (!sent) return { text: t.notSent, alarm: false };
  if (c.state === "revoked" || c.state === "expired")
    return { text: t.linkGone, alarm: false };
  return {
    text: `${fr.journey.now.waitFor(line.name)}${fr.journey.now.waitingOn(t.toAnswer)}`,
    alarm: false,
  };
}

/**
 * A split in cards (audit du Juridique du 04/12/2026, lot 4; Ibé 22/11: no
 * table to read people): a bar of 100 %, then one card per right holder —
 * their share in large, their role and who publishes them, their answer
 * (a dispute in red with its words) — then the total. `sent`: the version
 * went out (each answer said), else what is proposed. « Nouveau lien » on a
 * card whose link is gone, while the version is open.
 */
export function SplitCards({
  projectId,
  title,
  lines,
  sent,
  open,
}: {
  projectId: string;
  title: string;
  lines: SplitLine[];
  sent: boolean;
  open: boolean;
}) {
  const t = fr.legal.panels.split;
  const sum = totalUnits(lines.map((l) => l.units));
  const total = formatShare(sum);
  // Nothing typed yet (a locked proposal): no « 0 % » shown (audit G3).
  const typed = sum > 0;
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {typed && (
        <SplitBar units={lines.map((l) => l.units)} label={t.total(total)} />
      )}
      <SonCardGrid roomy>
        {lines.map((line, i) => {
          const answer = answerOf(line, sent);
          // Not sent yet: a person whose link cannot be e-mailed is said.
          const unreachable = sent ? null : reachNote(line);
          const role = [
            fr.legalSplits.roles[line.role],
            publisherOf(lines, i + 1),
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            <PersonCard
              key={line.id ?? `${line.name}-${i}`}
              name={line.name}
              sub={role}
              aside={
                typed ? (
                  <span className="text-2xl font-semibold">
                    {formatShare(line.units)}
                  </span>
                ) : undefined
              }
              text={
                sent || line.house ? (
                  <span className={answer.alarm ? "text-error" : undefined}>
                    {answer.text}
                  </span>
                ) : unreachable ? (
                  <span className="text-[color:var(--text-secondary)]">
                    {unreachable}
                  </span>
                ) : undefined
              }
              note={
                <>
                  {line.origin === "deal" && <FromDealBadge />}
                  {open &&
                    sent &&
                    line.id &&
                    !line.house &&
                    !line.confirmation.link &&
                    line.confirmation.state !== "confirmed" &&
                    line.confirmation.state !== "disputed" && (
                      <span className="pt-1">
                        <NewSplitLinkButton
                          projectId={projectId}
                          entryId={line.id}
                          name={line.name}
                          title={title}
                        />
                      </span>
                    )}
                </>
              }
            />
          );
        })}
      </SonCardGrid>
      {typed && (
        <div className="flex flex-col items-end gap-0.5">
          <p className="flex w-full justify-between text-body-md font-semibold">
            <span>{t.totalLabel}</span>
            <span>{total}</span>
          </p>
          {/* A draft under 100 % (spec PDS of 15/12/2026, § 5). */}
          {sum < FULL && (
            <p className="text-body-sm text-[color:var(--text-secondary)] tabular-nums">
              {fr.legalSplits.editor.remaining(pointsOf(FULL - sum))}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
