"use client";

import { useEffect, useId, useRef } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { PanelHead, type PanelCounter, type PanelStep } from "./panel-head";

import {
  PANEL_ITEM,
  PanelFieldRow,
  PanelRowButton,
  type PanelField,
  type PanelRow,
} from "./panel-rows";

export type { PanelField, PanelRow };

export type QuestionPanelProps = {
  // For a screen reader: « Question de PO ».
  label: string;
  title: string;
  example?: string | null;
  counter?: PanelCounter | null;
  step?: PanelStep | null;
  rows: PanelRow[];
  field?: PanelField | null;
  // Under the rows when there is no pencil line (« Annuler », « Passer »).
  foot?: { label: string; onClick: () => void } | null;
  // The cross (« Reprendre les questions » takes its place).
  close?: { label: string; onClick: () => void } | null;
  onEscape?: () => void;
  error?: string | null;
  busy?: boolean;
  // The keys, said under the panel on a computer.
  help?: string | null;
  // A new value moves the focus back into the panel (a new question).
  focusKey?: string;
  // Anchored at the bottom of a phone's screen, full width (a brief).
  docked?: boolean;
  className?: string;
};

/**
 * The question panel, in the place of the composer (Sacha, 07/12/2026: « comme
 * Claude, la fenêtre qui remplace le chat »; proto brief-questions, version
 * 13): the question large, its example, « ‹ n sur m › » and the cross; the
 * answers as numbered rows under a hairline; the pencil line last. One
 * component for PO's questions (ask_user) and for the briefs: a variant is
 * a prop. Keys local to the panel (a list's, not the app's shortcuts): ↑↓
 * between the rows, 1 to 9, Entrée, Échap.
 */
export function QuestionPanel({
  label,
  title,
  example,
  counter,
  step,
  rows,
  field,
  foot,
  close,
  onEscape,
  error,
  busy = false,
  help,
  focusKey,
  docked = false,
  className,
}: QuestionPanelProps) {
  const ref = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  // The focus moves without scrolling the page; the row is brought into
  // the list's own view (only the list scrolls, head and foot stay).
  const focusRow = (el: HTMLElement | null | undefined) => {
    if (!el) return;
    el.focus({ preventScroll: true });
    revealIn(list.current, el);
  };

  // Opened, or a new question: the current answer, else the first row,
  // else the field.
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    focusRow(
      root.querySelector<HTMLElement>("[data-current]") ??
        root.querySelector<HTMLElement>(`[${PANEL_ITEM}]`),
    );
  }, [focusKey]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    const typing = target instanceof HTMLInputElement;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (typing && target.type === "date") return;
      const items = [
        ...(ref.current?.querySelectorAll<HTMLElement>(`[${PANEL_ITEM}]`) ??
          []),
      ];
      if (items.length === 0) return;
      e.preventDefault();
      const at = items.indexOf(target);
      const next =
        at < 0
          ? 0
          : e.key === "ArrowDown"
            ? Math.min(items.length - 1, at + 1)
            : Math.max(0, at - 1);
      focusRow(items[next]);
    } else if (e.key === "Escape" && onEscape) {
      e.preventDefault();
      e.stopPropagation();
      onEscape();
    } else if (/^[1-9]$/.test(e.key) && !typing) {
      const row = rows[Number(e.key) - 1];
      if (!row) return;
      e.preventDefault();
      if (!busy) row.onSelect();
    }
  };

  const guard = (fn: () => void) => () => {
    if (!busy) fn();
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <section
        ref={ref}
        aria-labelledby={`${id}-q`}
        aria-busy={busy || undefined}
        onKeyDown={onKeyDown}
        className={cn(
          "flex max-h-[calc(100dvh-12.5rem)] flex-col rounded-2xl border border-[color:var(--border-default)] bg-[var(--surface-raised)] px-2 pt-1 pb-2 shadow-elevation-1",
          docked &&
            "max-sm:max-h-[72dvh] max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0 max-sm:pb-[max(0.5rem,env(safe-area-inset-bottom))]",
        )}
      >
        <span className="sr-only">{label}</span>
        <PanelHead
          titleId={`${id}-q`}
          title={title}
          example={example}
          step={step}
          counter={counter}
          close={close}
          guard={guard}
        />
        <div
          ref={list}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain [&>*:focus+*]:before:opacity-0 [&>*:hover+*]:before:opacity-0"
        >
          {rows.map((row, i) =>
            row.strong ? null : (
              <PanelRowButton
                key={row.key}
                row={{ ...row, onSelect: guard(row.onSelect) }}
                n={i + 1}
              />
            ),
          )}
        </div>
        {/* Always in view: « Valider (n) », the pencil line, « Passer ». */}
        {(rows.some((r) => r.strong) || field || foot) && (
          <div className="relative flex shrink-0 flex-col before:absolute before:inset-x-3 before:top-0 before:h-px before:bg-[var(--border-hairline)] [&>*:focus-within+*]:before:opacity-0 [&>*:focus+*]:before:opacity-0 [&>*:hover+*]:before:opacity-0">
            {rows.map((row, i) =>
              row.strong ? (
                <PanelRowButton
                  key={row.key}
                  row={{ ...row, onSelect: guard(row.onSelect) }}
                  n={i + 1}
                />
              ) : null,
            )}
            {field && (
              <PanelFieldRow
                key={`${focusKey ?? ""}-${field.placeholder}`}
                field={{
                  ...field,
                  onSubmit: (value) => !busy && field.onSubmit(value),
                  onSkip: field.onSkip && guard(field.onSkip),
                }}
                id={`${id}-field`}
                errorId={`${id}-error`}
              />
            )}
            {!field && foot && (
              <div className="flex justify-end px-3 pt-2 pb-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="max-sm:h-11"
                  onClick={guard(foot.onClick)}
                >
                  {foot.label}
                </Button>
              </div>
            )}
          </div>
        )}
        {error && (
          <p
            id={`${id}-error`}
            role="alert"
            className="px-3 pt-1 pb-2 pl-14 text-body-sm text-[color:var(--error)]"
          >
            {error}
          </p>
        )}
      </section>
      {help && (
        <p className="text-center text-caption text-[color:var(--text-tertiary)] max-sm:hidden">
          {help}
        </p>
      )}
    </div>
  );
}

/** Scrolls a list so that a row inside it is in view, nearest edge. */
function revealIn(list: HTMLElement | null, el: HTMLElement) {
  if (!list || !list.contains(el)) return;
  const box = list.getBoundingClientRect();
  const row = el.getBoundingClientRect();
  if (row.top < box.top) list.scrollTop -= box.top - row.top;
  else if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom;
}
