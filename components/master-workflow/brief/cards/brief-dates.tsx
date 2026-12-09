"use client";

import { useOptimistic, useState, useTransition } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { IconDisc } from "@/components/icons";
import { PageAside } from "@/components/shell/page-aside";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import type { BoardItem, BoardMove } from "@/components/ui/planche/model";
import { cardId, PlancheBoard } from "@/components/ui/planche/planche-board";
import { toast } from "@/components/ui/toast";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { planche } from "@/lib/i18n/fr/planche";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";
import { BRIEF_DATES, type BriefDate } from "@/lib/master-workflow/brief-types";
import { addDays, dayOffset } from "@/lib/strategy/calendar";
import { dayOf, shortWeekday } from "@/lib/ui/planche/days";
import { formatDay } from "@/lib/utils/day";

import { briefDateField } from "../brief-fields";

const fr = { masterBrief, planche };

const t = fr.masterBrief.dates;
const LANE = "release";
const KINDS = { date: { label: t.kind, icon: IconDisc } };

type Dates = Record<BriefDate, { value: string | null; proposed: boolean }>;

/**
 * « Dates » of the Brief du master on the Planche, the board of the Brief
 * de sortie and of the Brief de cadrage (audit Master du 04/12/2026, § 1.4
 * « Quatre dates »): one lane, the release, the four dates at their J-n,
 * the master final « À dater » while it has no day; « Planning » or
 * « Liste », zoom by the axis. For whoever edits, a card is dragged (or
 * moved with the arrows) or opens the panel at the right (‹ J-n ›, the day,
 * « Revenir à la date proposée »); the order is refused by the server with
 * its reason. Proposed dates (6 / 3 / 1 days before the master final,
 * ticket § 7) read as the others: recording the Brief checks them.
 */
export function BriefDates({
  projectId,
  dates,
  release,
  releaseName,
  canEdit,
  error,
}: {
  projectId: string;
  dates: Dates;
  // The release day the lane counts from (ISO), else none.
  release: string | null;
  releaseName: string;
  canEdit: boolean;
  // « Enregistrer le Brief » refused without the master final.
  error: string | null;
}) {
  const base: BoardItem[] = BRIEF_DATES.map((key) => {
    const value = dates[key].value;
    return {
      key,
      name: t.names[key],
      type: "date",
      lane: LANE,
      offset: value && release ? dayOffset(value, release) : null,
      movable: canEdit && Boolean(value && release),
      // No release to count from: the day itself, instead of « À dater ».
      note: value && !release ? formatDay(value) : undefined,
    };
  }).filter(
    (item) =>
      item.offset !== null || item.key === "masterFinalDue" || item.note,
  );
  const [items, shift] = useOptimistic(
    base,
    (current, to: { key: string; offset: number }) =>
      current.map((i) => (i.key === to.key ? { ...i, offset: to.offset } : i)),
  );
  const [, start] = useTransition();
  const [opened, setOpened] = useState<BriefDate | null>(null);
  const [notice, setNotice] = useState<{ text: string; undo: () => void }>();

  const move = (item: BoardItem, to: BoardMove, undoing = false) => {
    if (item.offset === null || to.offset === null || !release) return;
    const key = item.key as BriefDate;
    const from = item.offset;
    const offset = to.offset;
    start(async () => {
      shift({ key, offset });
      const result = await saveBriefFact(projectId, {
        [key]: addDays(release, offset),
      });
      if (!result.ok) return void toast.error(result.error);
      if (undoing) return setNotice(undefined);
      const day = dayOf(release, offset);
      setNotice({
        text: t.moved(fr.planche.when(offset, day ? shortWeekday(day) : null)),
        undo: () => move({ ...item, offset }, { ...to, offset: from }, true),
      });
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <PlancheBoard
        title={t.title}
        kinds={KINDS}
        lanes={[{ key: LANE, name: releaseName, date: release }]}
        items={items}
        onOpen={
          canEdit ? (item) => setOpened(item.key as BriefDate) : undefined
        }
        onMove={canEdit ? move : undefined}
        selectedKey={opened}
        trayDrop={false}
        notice={
          notice && (
            <span
              role="status"
              className="flex items-center gap-2 text-body-sm text-[color:var(--text-secondary)]"
            >
              {notice.text}
              <Button
                size="sm"
                variant="link"
                className="h-auto px-0"
                onClick={() => {
                  notice.undo();
                  setNotice(undefined);
                }}
              >
                {fr.planche.undo}
              </Button>
            </span>
          )
        }
        footer={
          error && (
            <p
              id={briefDateField("masterFinalDue")}
              className="text-body-sm font-semibold text-error"
            >
              {error}
            </p>
          )
        }
      />
      {canEdit && (
        <PageAside
          open={opened !== null}
          title={opened ? t.names[opened] : ""}
          onClose={() => setOpened(null)}
          returnFocusId={opened ? cardId(opened) : null}
        >
          {opened && (
            <DatePanel
              // Another card opened starts its own field.
              key={opened}
              projectId={projectId}
              dateKey={opened}
              value={dates[opened].value}
              proposed={dates[opened].proposed}
              release={release}
            />
          )}
        </PageAside>
      )}
    </div>
  );
}

/** The panel of one date: a day earlier or later, the day itself, back to
 * the proposed one. Saved at once; the server refuses a wrong order. */
function DatePanel({
  projectId,
  dateKey,
  value,
  proposed,
  release,
}: {
  projectId: string;
  dateKey: BriefDate;
  value: string | null;
  proposed: boolean;
  release: string | null;
}) {
  const [day, setDay] = useState(value ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const save = (next: string | null) =>
    start(async () => {
      setError(null);
      const result = await saveBriefFact(projectId, { [dateKey]: next });
      if (!result.ok) return setError(result.error);
      if (next) setDay(next);
      toast.success(fr.masterBrief.cards.saved);
    });
  const offset = value && release ? dayOffset(value, release) : null;
  const fieldId = `brief-date-${dateKey}`;
  return (
    <div className="flex flex-col gap-5">
      {value && offset !== null && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="icon-sm"
            variant="outline"
            aria-label={t.earlier}
            disabled={pending}
            onClick={() => save(addDays(value, -1))}
          >
            ‹
          </Button>
          <span className="min-w-12 text-center text-body-md font-semibold tabular-nums">
            {fr.planche.jn(offset)}
          </span>
          <Button
            size="icon-sm"
            variant="outline"
            aria-label={t.later}
            disabled={pending}
            onClick={() => save(addDays(value, 1))}
          >
            ›
          </Button>
          <span className="text-body-sm text-[color:var(--text-secondary)]">
            {formatDay(value)}
          </span>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor={fieldId}>{t.pick}</Label>
        <div className="flex flex-wrap items-center gap-2">
          <DatePicker
            id={fieldId}
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="max-w-52"
          />
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => (day ? save(day) : setError(t.pickRequired))}
          >
            {t.apply}
          </Button>
        </div>
        <FormMessage kind="error">{error}</FormMessage>
      </div>
      {dateKey !== "masterFinalDue" &&
        (proposed ? (
          <p className="text-body-sm text-[color:var(--text-secondary)]">
            {t.proposedLine[dateKey]}
          </p>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="self-start"
            disabled={pending}
            onClick={() => save(null)}
          >
            {t.backToProposed}
          </Button>
        ))}
    </div>
  );
}
