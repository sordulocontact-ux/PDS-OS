"use client";

import { IconPenWriting2, IconPlus, IconTrash } from "nucleo-sharp-essential";
import { useState } from "react";

import { OptionSelect } from "@/components/framing/option-select";
import {
  caption,
  secondary,
} from "@/components/projects/release-plans/plan-classes";
import { PlanDialog } from "@/components/projects/release-plans/plan-dialog";
import { usePlanDraft } from "@/components/projects/release-plans/plan-draft";
import {
  ActionDateForm,
  channelItems,
  channelOf,
  EntryForm,
  NONE,
} from "@/components/projects/release-plans/plan-forms";
import { PageSection } from "@/components/shell/page-section";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  DataTableActionsCell,
  DataTableActionsHead,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
  EMPTY_CELL,
} from "@/components/ui/data-table";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { StatusBadge } from "@/components/ui/status-badge";
import { Switch } from "@/components/ui/switch";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import type { PlanAction } from "@/lib/projects/title-plan/build";
import type {
  ActionDate,
  TimelineEntry,
} from "@/lib/projects/title-plan/model";
import { formatShortDate } from "@/lib/release/format";
import { cn } from "@/lib/utils";

const t = titleReleasePlans;
const tl = t.sections.timeline;

const BLANK_DATE: ActionDate = {
  channel: null,
  account: "",
  validated: false,
  visual: null,
};

type Row =
  | { kind: "action"; key: string; date: string; action: PlanAction }
  | { kind: "entry"; key: string; date: string; entry: TimelineEntry }
  | { kind: "release"; key: string; date: string };

/** « Timeline »: the dated actions of the document, the plan's own dates and
 * the release day. In place: its channel and its validation; the rest of a
 * date (its account, its person, its image) in its form. */
export function TimelineSection({ editable }: { editable: boolean }) {
  const { plan, config, run } = usePlanDraft();
  const [dialog, setDialog] = useState<
    | { kind: "add" }
    | { kind: "entry"; entry: TimelineEntry }
    | { kind: "action"; action: PlanAction }
    | null
  >(null);
  const release = plan.release.date;
  const rows: Row[] = [
    ...plan.actions.flatMap((action): Row[] =>
      action.date && config.actions?.[action.key]?.include !== false
        ? [{ kind: "action", key: action.key, date: action.date, action }]
        : [],
    ),
    ...(config.timeline ?? []).map((entry): Row => ({
      kind: "entry",
      key: entry.id,
      date: entry.date,
      entry,
    })),
    ...(release
      ? [{ kind: "release" as const, key: "release", date: release }]
      : []),
  ].sort((x, y) => x.date.localeCompare(y.date));
  const name = (id: string | null) =>
    id ? (plan.members.find((m) => m.personId === id)?.name ?? null) : null;
  // An action's date lives in `actionDates`, the plan's own in `timeline`.
  const change = (
    key: string,
    patch: Partial<Pick<ActionDate, "channel" | "validated">>,
  ) =>
    run((now) =>
      now.timeline?.some((x) => x.id === key)
        ? {
            timeline: now.timeline.map((x) =>
              x.id === key ? { ...x, ...patch } : x,
            ),
          }
        : {
            actionDates: {
              ...(now.actionDates ?? {}),
              [key]: { ...(now.actionDates?.[key] ?? BLANK_DATE), ...patch },
            },
          },
    );
  return (
    <PageSection
      id="plan-timeline"
      title={tl.title}
      card
      action={
        editable ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDialog({ kind: "add" })}
          >
            <IconPlus aria-hidden />
            {tl.add}
          </Button>
        ) : undefined
      }
    >
      {rows.length === 0 ? (
        <p className={caption}>{tl.empty}</p>
      ) : (
        <DataTable>
          <DataTableHeader>
            <DataTableHead icon="date" className="w-32">
              {tl.columns.date}
            </DataTableHead>
            <DataTableHead icon="format" fill>
              {tl.columns.format}
            </DataTableHead>
            <DataTableHead icon="kind" hideBelow="sm" className="w-52">
              {tl.columns.channel}
            </DataTableHead>
            <DataTableHead icon="decision" hideBelow="sm" className="w-28">
              {tl.columns.validation}
            </DataTableHead>
            <DataTableActionsHead label={tl.columns.actions} />
          </DataTableHeader>
          <DataTableBody>
            {rows.map((row) => {
              const isRelease = row.kind === "release" || row.date === release;
              const meta =
                row.kind === "action"
                  ? (config.actionDates?.[row.key] ?? BLANK_DATE)
                  : row.kind === "entry"
                    ? row.entry
                    : null;
              const format =
                row.kind === "action"
                  ? row.action.title
                  : row.kind === "entry"
                    ? row.entry.format
                    : tl.release(plan.label);
              const owner =
                row.kind === "action"
                  ? name(row.action.ownerId)
                  : row.kind === "entry"
                    ? name(row.entry.owner)
                    : null;
              const channel = meta?.channel ? t.channels[meta.channel] : null;
              const validation =
                row.kind === "release" ? null : meta?.validated ? (
                  <StatusBadge tone="success" size="sm">
                    {tl.validated}
                  </StatusBadge>
                ) : (
                  <StatusBadge tone="warning" size="sm">
                    {tl.toValidate}
                  </StatusBadge>
                );
              const actions: RowAction[] = !editable
                ? []
                : row.kind === "action"
                  ? [
                      {
                        key: "edit",
                        label: tl.edit,
                        icon: IconPenWriting2,
                        onSelect: () =>
                          setDialog({ kind: "action", action: row.action }),
                      },
                    ]
                  : row.kind === "entry"
                    ? [
                        {
                          key: "edit",
                          label: tl.edit,
                          icon: IconPenWriting2,
                          onSelect: () =>
                            setDialog({ kind: "entry", entry: row.entry }),
                        },
                        {
                          key: "remove",
                          label: tl.remove,
                          icon: IconTrash,
                          onSelect: () =>
                            run(
                              (now) => ({
                                timeline: (now.timeline ?? []).filter(
                                  (x) => x.id !== row.key,
                                ),
                              }),
                              tl.removed,
                            ),
                        },
                      ]
                    : [];
              return (
                <DataTableRow key={`${row.kind}:${row.key}`}>
                  <DataTableCell className="w-32">
                    <span className="flex items-center gap-1.5 tabular-nums">
                      {isRelease && (
                        <span
                          aria-hidden
                          className="size-2 shrink-0 rounded-full bg-[var(--tone-danger-fg)]"
                        />
                      )}
                      {formatShortDate(row.date)}
                    </span>
                  </DataTableCell>
                  <DataTableCell fill className="whitespace-normal">
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="break-words">{format}</span>
                      <span className={caption}>
                        {[
                          row.kind === "action" ? tl.fromAction : null,
                          isRelease ? tl.releaseDay : null,
                          meta?.account || null,
                          owner,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                      {channel && (
                        <span className={cn(caption, "sm:hidden")}>
                          {channel}
                        </span>
                      )}
                      {validation && (
                        <span className="sm:hidden">{validation}</span>
                      )}
                    </span>
                  </DataTableCell>
                  <DataTableCell hideBelow="sm" className="w-52">
                    {editable && meta ? (
                      <OptionSelect
                        id={`plan-date-channel-${row.key}`}
                        label={tl.channelOf(format)}
                        options={channelItems()}
                        value={meta.channel ?? NONE}
                        onChange={(raw) =>
                          change(row.key, { channel: channelOf(raw) })
                        }
                      />
                    ) : (
                      <span className={cn(!channel && secondary)}>
                        {channel ?? EMPTY_CELL}
                      </span>
                    )}
                  </DataTableCell>
                  <DataTableCell hideBelow="sm" className="w-28">
                    {editable && meta ? (
                      <Switch
                        id={`plan-date-validated-${row.key}`}
                        label={tl.validatedOf(format)}
                        checked={meta.validated}
                        onChange={(validated) => change(row.key, { validated })}
                      />
                    ) : (
                      (validation ?? (
                        <span className={secondary}>{EMPTY_CELL}</span>
                      ))
                    )}
                  </DataTableCell>
                  <DataTableActionsCell>
                    <RowActions label={tl.rowLabel(format)} actions={actions} />
                  </DataTableActionsCell>
                </DataTableRow>
              );
            })}
          </DataTableBody>
        </DataTable>
      )}
      <PlanDialog
        open={dialog?.kind === "add" || dialog?.kind === "entry"}
        onClose={() => setDialog(null)}
        title={
          dialog?.kind === "entry"
            ? t.forms.entry.editTitle
            : t.forms.entry.addTitle
        }
        size="medium"
      >
        {(dialog?.kind === "add" || dialog?.kind === "entry") && (
          <EntryForm
            entry={dialog.kind === "entry" ? dialog.entry : null}
            onDone={() => setDialog(null)}
          />
        )}
      </PlanDialog>
      <PlanDialog
        open={dialog?.kind === "action"}
        onClose={() => setDialog(null)}
        title={
          dialog?.kind === "action"
            ? t.forms.entry.actionTitle(dialog.action.title)
            : ""
        }
        size="medium"
      >
        {dialog?.kind === "action" && (
          <ActionDateForm
            action={dialog.action}
            onDone={() => setDialog(null)}
          />
        )}
      </PlanDialog>
    </PageSection>
  );
}
