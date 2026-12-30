import { AddEmailButton } from "@/components/legal/splits/add-email-button";
import { FromDealBadge } from "@/components/legal/splits/from-deal-badge";
import {
  holderCardClass,
  HolderNote,
  HolderWho,
} from "@/components/legal/splits/holder-who";
import { LinkLineButton } from "@/components/legal/splits/link-line-button";
import { NewSplitLinkButton } from "@/components/legal/splits/split-actions";
import { StatusBadge } from "@/components/ui/status-badge";
import { legal } from "@/lib/i18n/fr/legal";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { groupHolders } from "@/lib/legal/splits/holders";
import type { SplitLine } from "@/lib/legal/splits/queries";
import { reachNote } from "@/lib/legal/splits/send-check";
import { formatShare } from "@/lib/legal/splits/shares";
import { splitConfirmationTone } from "@/lib/ui/state-tones";
import { cn } from "@/lib/utils";

const fr = { legal, legalSplits };

const row = "grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-3 px-4 py-3";

/** The lines in the list's order: each creator, each publisher (by its
 * index) once under whom it represents; a publisher that represents nobody
 * (an older version) last. */
function blocksOf(lines: SplitLine[]) {
  const creators = lines.flatMap((l, i) => (l.role === "publisher" ? [] : [i]));
  const keysOf = (i: number) =>
    lines
      .flatMap((l, j) =>
        l.role === "publisher" && l.represents?.includes(i + 1) ? [j] : [],
      )
      .sort((a, b) => Number(lines[a]!.house) - Number(lines[b]!.house))
      .map(String);
  const groups = groupHolders(creators, keysOf).map((g) => ({
    creators: g.creators,
    publishers: g.publishers.map(Number),
  }));
  const placed = new Set(groups.flatMap((g) => g.publishers));
  const loose = lines.flatMap((l, j) =>
    l.role === "publisher" && !placed.has(j) ? [j] : [],
  );
  if (loose.length) groups.push({ creators: [], publishers: loose });
  return groups;
}

/**
 * A split read (proto « Proposé v3 », Sacha 17/12/2026): the same list as
 * the editor, each share in figures; sent (`sent`), each right holder's
 * answer in a pill — never PDS Éditions, the team — a dispute's words in
 * red, « Nouveau lien » on a line whose link is gone while `open`; not
 * sent, who cannot be e-mailed their link yet. No total: it is in the
 * editor only (Sacha, 21/12/2026).
 */
export function SplitHolders({
  projectId,
  title,
  lines,
  sent,
  open,
  fix,
}: {
  projectId: string;
  title: string;
  lines: SplitLine[];
  sent: boolean;
  open: boolean;
  // Not sent and writable: what is missing to send is mended on its line.
  fix?: { masterId: string; note: string };
}) {
  const t = fr.legalSplits;
  const line = (i: number, publisher: boolean) => {
    const l = lines[i]!;
    const c = l.confirmation;
    const note = sent ? null : reachNote(l);
    const renew =
      open &&
      sent &&
      l.id &&
      !l.house &&
      !c.link &&
      c.state !== "confirmed" &&
      c.state !== "disputed";
    return (
      <div key={i} className={cn(row, publisher && "border-dashed pl-12")}>
        <HolderWho
          name={l.name}
          organization={publisher}
          pill={
            l.house ? (
              <StatusBadge tone="info" size="sm">
                {t.editor.you}
              </StatusBadge>
            ) : sent ? (
              <StatusBadge tone={splitConfirmationTone[c.state]} size="sm">
                {t.confirmationStates[c.state]}
              </StatusBadge>
            ) : null
          }
          sub={
            <>
              <HolderNote>
                {publisher && l.represents?.length
                  ? t.editor.represents(
                      l.represents.map((p) => lines[p - 1]?.name ?? ""),
                    )
                  : t.roles[l.role]}
              </HolderNote>
              {c.state === "disputed" && (
                <span className="text-[length:var(--type-body-sm)] text-error">
                  {fr.legal.panels.split.disputedBy(c.comment ?? "")}
                </span>
              )}
              {note && <HolderNote>{note}</HolderNote>}
              {note && fix && (
                <span className="pt-1">
                  {!l.contactId ? (
                    <LinkLineButton
                      split={{ projectId, lines, ...fix }}
                      name={l.name}
                    />
                  ) : (
                    <AddEmailButton
                      projectId={projectId}
                      contactId={l.contactId}
                      name={l.name}
                    />
                  )}
                </span>
              )}
              {l.origin === "deal" && <FromDealBadge />}
              {renew && (
                <span className="pt-1">
                  <NewSplitLinkButton
                    projectId={projectId}
                    entryId={l.id!}
                    name={l.name}
                    title={title}
                  />
                </span>
              )}
            </>
          }
        />
        <span className="flex h-10 items-center font-semibold tabular-nums">
          {formatShare(l.units)}
        </span>
      </div>
    );
  };
  const groups = blocksOf(lines);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {groups.map((g, k) => (
        <div key={k} className={holderCardClass}>
          {g.creators.map((i) => line(i, false))}
          {g.publishers.map((i) => line(i, true))}
        </div>
      ))}
    </div>
  );
}
