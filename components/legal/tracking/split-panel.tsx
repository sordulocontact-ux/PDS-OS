import { ProposeSplitButton } from "@/components/legal/splits/split-actions";
import { SplitHolders } from "@/components/legal/splits/split-holders";
import { SplitLinks } from "@/components/legal/splits/split-links";
import { SplitEditorInline } from "@/components/legal/tracking/split-editor-inline";
import { StepSection } from "@/components/shell/journey/step-section";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { ToneCallout } from "@/components/ui/tone-callout";
import { legal } from "@/lib/i18n/fr/legal";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import type { SplitLine, TitleSplit } from "@/lib/legal/splits/queries";

const fr = { legal, legalSplits };

/**
 * One title's split in its démarche (recette Juridique V1, JUR-01), as one
 * list of right holders (proto « Proposé v3 », Sacha 17/12/2026): each
 * creator, each publisher once under whom it represents, then the total.
 * Proposed (pre-filled from the credits, or the title's page), it is
 * corrected in the editor, which saves a draft or sends it — one link per
 * creator and per publisher outside the house; the database refuses a total
 * that is not exactly 100 %. Sent: each line says its answer in a pill, a
 * dispute in red; « Modifier la répartition » makes a version 2 whose
 * reason is asked (same links). Confirmed by all: the list, done. The list
 * is always the section « Répartition », its button at the right of the
 * title (Sacha, 21/12/2026).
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
  // A version after the first says which and why (the reason asked), under
  // the section's title.
  const why = (v: { version: number; note: string | null } | null) =>
    v && v.version > 1
      ? [page.version(v.version), v.note ? page.note(v.note) : null]
          .filter(Boolean)
          .join(" · ")
      : undefined;
  const cards = (lines: SplitLine[], sent: boolean, open = false) => (
    <div data-split-view>
      <SplitHolders
        projectId={projectId}
        title={split.title}
        lines={lines}
        sent={sent}
        open={open}
        fix={
          sent || readOnly
            ? undefined
            : { masterId: split.masterId, note: draft?.note ?? "" }
        }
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
      <StepSection title={page.heading}>{cards(lines, false)}</StepSection>
    );
  }
  // The cards under the title « Répartition », the button that opens the
  // editor at the right of it.
  const editor = (
    initial: SplitLine[],
    version: number | null,
    startOpen: boolean,
    label: string,
    options: {
      primary?: boolean;
      read?: React.ReactNode;
      description?: string;
    } = {},
  ) => (
    <SplitEditorInline
      projectId={projectId}
      masterId={split.masterId}
      title={split.title}
      initial={initial}
      hints={hints}
      version={version}
      startOpen={startOpen}
      label={label}
      primary={options.primary}
      heading={options.read ? page.heading : undefined}
      description={options.description}
    >
      {options.read}
    </SplitEditorInline>
  );
  // Sending, its rule behind the ⓘ (who answers, 30 days, 100 %).
  const send = (
    lines: SplitLine[],
    target: { versionId: string } | { masterId: string },
  ) => (
    <div className="flex flex-wrap items-center gap-2">
      <span data-split-view className="contents">
        <ProposeSplitButton
          projectId={projectId}
          target={target}
          title={split.title}
          split={{
            masterId: split.masterId,
            note: draft?.note ?? "",
            lines,
          }}
        />
      </span>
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
        {editor(draft.lines, active?.version ?? null, false, page.editFirst, {
          read: cards(draft.lines, false),
          description: why(draft),
        })}
        {send(draft.lines, { versionId: draft.id })}
      </div>
    );

  if (!active) {
    if (split.proposal.length === 0)
      return <ToneCallout tone="info">{page.noCreators}</ToneCallout>;
    if (split.fromTitle)
      return (
        <div className={editing}>
          {editor(split.proposal, null, false, page.editFirst, {
            read: cards(split.proposal, false),
          })}
          {send(split.proposal, { masterId: split.masterId })}
        </div>
      );
    return editor(split.proposal, null, true, page.prepare);
  }

  const open = active.status !== "confirmed";
  return (
    <div className={editing}>
      {/* « Modifier la répartition »: a version 2, its reason asked
          (proto « Proposé v3 », 17/12/2026); it presses once disputed. */}
      {open ? (
        editor(active.lines, active.version, false, t.changeSplit, {
          primary: active.status === "disputed",
          read: cards(active.lines, true, open),
          description: why(active),
        })
      ) : (
        <StepSection title={page.heading} description={why(active)}>
          {cards(active.lines, true)}
        </StepSection>
      )}
      {open && active.status !== "disputed" && (
        // More air between « Répartition » and the links (Sacha, 21/12/2026).
        <div data-split-view className="mt-6">
          <SplitLinks
            projectId={projectId}
            title={split.title}
            lines={active.lines}
          />
        </div>
      )}
    </div>
  );
}
