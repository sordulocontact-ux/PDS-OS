"use client";

import {
  IconBox2,
  IconCalendarDays,
  IconChartBarTrendUp,
  IconFeather,
  IconLock,
  IconMoneyBillCoin,
  IconSliders,
  IconStar,
  IconTarget,
  IconUnorderedList,
  IconUser,
} from "nucleo-sharp-essential";

import {
  DateEditor,
  MoneyEditor,
  TextEditor,
  type EditorProps,
} from "@/components/framing/brief/brief-editors";
import { MeasuresEditor } from "@/components/framing/brief/brief-measures-editor";
import {
  EngineersEditor,
  MemberEditor,
  NeedsEditor,
} from "@/components/framing/brief/brief-team-editors";
import { IconDisc } from "@/components/icons";
import { bulletItems } from "@/components/ui/bullet-items";
import { BulletText } from "@/components/ui/bullet-text";
import { FactCard, FactSlot } from "@/components/ui/fact-card";
import { People, peopleOf } from "@/components/framing/brief/brief-people";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import type { BriefField, BriefFieldKey } from "@/lib/framing/brief-form";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";
import { cn } from "@/lib/utils";

const t = framingBrief;

/** The id of a line of the Brief: the send moves the focus to the first
 * one missing. */
export const briefTokenId = (key: BriefFieldKey) => `brief-${key}`;

/** The icon before each label (Nucleo Sharp, no fill, the secondary ink:
 * the Planche's facts, Sacha 04/12/2026). */
const ICONS = {
  project: IconDisc,
  titles: IconUnorderedList,
  target_date: IconCalendarDays,
  budget_envelope: IconMoneyBillCoin,
  calendar_constraints: IconLock,
  deadlines: IconCalendarDays,
  objective: IconTarget,
  success_criteria: IconChartBarTrendUp,
  main_priority: IconStar,
  needs: IconBox2,
  owner: IconUser,
  creative_direction: IconFeather,
  engineers: IconSliders,
} satisfies Record<BriefFieldKey, unknown>;

const EDITORS: Partial<
  Record<BriefField["editor"]["kind"], (p: EditorProps) => React.ReactNode>
> = {
  text: TextEditor,
  date: DateEditor,
  money: MoneyEditor,
  measures: MeasuresEditor,
  needs: NeedsEditor,
  member: MemberEditor,
  engineers: EngineersEditor,
};

// Words, not a figure: read at the regular weight once they run long (a
// version read back keeps its words, its editor is gone: by key).
const WORDS: ReadonlySet<BriefFieldKey> = new Set([
  "calendar_constraints",
  "objective",
  "success_criteria",
  "main_priority",
  "needs",
]);
const PROSE_AFTER = 60;
// Room in the grid: two columns past a sentence, the row past a paragraph.
const WIDE_AFTER = 90;
const FULL_AFTER = 240;

/** Whether the line opens an editor for the person looking. */
export const opensEditor = (field: BriefField, editable: boolean) =>
  editable && Boolean(EDITORS[field.editor.kind]);

/**
 * One line of the Brief de cadrage as a card (the Planche, Sacha
 * 04/12/2026: « en planche comme le marketing »): its icon and label, its
 * value, where it comes from behind ⓘ. Empty and required, a dashed place
 * that says what to put there (« + Écrire l'objectif »). For its author a
 * click opens the line in the card, across the grid: Entrée saves, Échap
 * or « Annuler » goes back. Red with its reason once a send was tried.
 */
export function BriefCard({
  projectId,
  field,
  editable,
  open,
  onOpen,
  showError,
}: {
  projectId: string;
  field: BriefField;
  editable: boolean;
  open: boolean;
  onOpen: (key: BriefFieldKey | null) => void;
  showError: boolean;
}) {
  const Editor = EDITORS[field.editor.kind];
  const canEdit = editable && Boolean(Editor);
  const error = showError ? field.error : null;
  const label = field.required && editable ? `${field.label}*` : field.label;
  const icon = ICONS[field.key];
  const close = () => onOpen(null);

  if (open && canEdit && Editor)
    return (
      <div
        className="col-span-full flex min-w-0 flex-col gap-3 rounded-xl border border-[color:var(--selection)] bg-card p-4"
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          e.stopPropagation();
          close();
        }}
      >
        <Editor
          projectId={projectId}
          field={field}
          onDone={close}
          onCancel={close}
        />
        {error && (
          <p className="text-body-sm font-semibold text-error">{error}</p>
        )}
      </div>
    );

  if (field.value === null)
    return (
      <FactSlot
        id={briefTokenId(field.key)}
        label={label}
        icon={icon}
        actionText={t.slot[field.key] ?? field.label}
        emptyLabel={t.notProvided}
        error={error}
        onClick={canEdit ? () => onOpen(field.key) : undefined}
      />
    );

  const length = field.value.length;
  const people = peopleOf(field);
  // Several elements in a long text: a list, not one block (D2).
  const bullets = WORDS.has(field.key) && bulletItems(field.value) !== null;
  return (
    <FactCard
      id={briefTokenId(field.key)}
      label={label}
      icon={icon}
      value={
        people ? (
          <People people={people} />
        ) : bullets ? (
          <BulletText text={field.value} />
        ) : (
          field.value
        )
      }
      prose={WORDS.has(field.key) && (length > PROSE_AFTER || bullets)}
      className={cn(
        people
          ? null
          : length > FULL_AFTER
            ? "col-span-full"
            : length > WIDE_AFTER && "@md:col-span-2",
      )}
      badge={
        field.source ? (
          <FactSourceHint label={field.source} inert={canEdit} />
        ) : undefined
      }
      error={error}
      onClick={canEdit ? () => onOpen(field.key) : undefined}
      actionLabel={canEdit ? t.editLine(field.label) : undefined}
    />
  );
}
