import { ProposeSplitButton } from "@/components/legal/splits/split-actions";
import { SplitCards } from "@/components/legal/splits/split-cards";
import { SplitLinks } from "@/components/legal/splits/split-links";
import { SplitEditorInline } from "@/components/legal/tracking/split-editor-inline";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { ToneCallout } from "@/components/ui/tone-callout";
import { legal } from "@/lib/i18n/fr/legal";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import type { SplitLine, TitleSplit } from "@/lib/legal/splits/queries";

const fr = { legal, legalSplits };

/**
 * One title's split in its démarche (recette Juridique V1, JUR-01), in cards
 * (audit du Juridique du 04/12/2026, lot 4): a bar of 100 %, one card per
 * right holder with their share in large. Proposed (pre-filled from the
 * credits, or the title's page), it is corrected in the editor then « Envoyer
 * pour confirmation » — one link per creator and per publisher outside the
 * house, the rule behind the ⓘ; the database refuses a total that is not
 * exactly 100 %. Sent: each card says its answer; a dispute is in red on the
 * person's card, « Modifier la répartition » makes a version 2 whose reason
 * is asked (same links). Confirmed by all: the cards, done.
 */
export function SplitPanel({
  projectId,
  split,
  readOnly = false,
}: {
  projectId: string;
  split: TitleSplit;
  // A locked step (audit du 04/12/2026, B5; VISION-UX § 4: « on ne peut
  // rien y faire »): the split proposed, read only, no editor nor button.
  readOnly?: boolean;
}) {
  const t = fr.legal.panels.split;
  const page = fr.legalSplits.page;
  const { active, draft, hints } = split;
  // A version after the first says which and why (the reason asked).
  const why = (v: { version: number; note: string | null } | null) =>
    v && v.version > 1 ? (
      <p className="text-body-sm text-[color:var(--text-secondary)]">
        {[page.version(v.version), v.note ? page.note(v.note) : null]
          .filter(Boolean)
          .join(" · ")}
      </p>
    ) : null;
  const cards = (lines: SplitLine[], sent: boolean, open = false) => (
    <div data-split-view>
      <SplitCards
        projectId={projectId}
        title={split.title}
        lines={lines}
        sent={sent}
        open={open}
      />
    </div>
  );
  // « Modifier avant l'envoi » opened: the form takes the place of the
  // cards and of « Envoyer pour confirmation » (never send what is being
  // changed).
  const editing =
    "flex min-w-0 flex-col gap-4 [&:has([data-split-editing])_[data-split-view]]:hidden";
  if (readOnly && !active) {
    const lines = draft?.lines ?? split.proposal;
    return lines.length === 0 ? (
      <ToneCallout tone="info">{page.noCreators}</ToneCallout>
    ) : (
      cards(lines, false)
    );
  }
  const editor = (
    initial: SplitLine[],
    version: number | null,
    startOpen: boolean,
    label: string,
    primary = false,
  ) => (
    <SplitEditorInline
      projectId={projectId}
      masterId={split.masterId}
      initial={initial}
      hints={hints}
      instrumental={split.instrumental}
      version={version}
      startOpen={startOpen}
      label={label}
      primary={primary}
    />
  );
  // Sending, its rule behind the ⓘ (who answers, 30 days, 100 %).
  const send = (
    lines: SplitLine[],
    target: { versionId: string } | { masterId: string },
    edit: React.ReactNode,
  ) => (
    <div className="flex flex-wrap items-center gap-2">
      <span data-split-view className="contents">
        <ProposeSplitButton
          projectId={projectId}
          target={target}
          title={split.title}
        />
      </span>
      {edit}
      <span data-split-view className="contents">
        <FactSourceHint
          label={t.sendInfo(lines.filter((l) => !l.house).map((l) => l.name))}
        />
      </span>
    </div>
  );

  if (draft)
    return (
      <div className={editing}>
        {why(draft)}
        {cards(draft.lines, false)}
        {send(
          draft.lines,
          { versionId: draft.id },
          editor(draft.lines, active?.version ?? null, false, page.editFirst),
        )}
      </div>
    );

  if (!active) {
    if (split.proposal.length === 0)
      return <ToneCallout tone="info">{page.noCreators}</ToneCallout>;
    if (split.fromTitle)
      return (
        <div className={editing}>
          {cards(split.proposal, false)}
          {send(
            split.proposal,
            { masterId: split.masterId },
            editor(split.proposal, null, false, page.editFirst),
          )}
        </div>
      );
    return editor(split.proposal, null, true, page.prepare);
  }

  const open = active.status !== "confirmed";
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {why(active)}
      {cards(active.lines, true, open)}
      {active.status === "disputed" &&
        editor(active.lines, active.version, false, t.changeSplit, true)}
      {open && active.status !== "disputed" && (
        <SplitLinks
          projectId={projectId}
          title={split.title}
          lines={active.lines}
        />
      )}
    </div>
  );
}
