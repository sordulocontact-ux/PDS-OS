"use client";

import { useState, useTransition, type ReactNode } from "react";

import { CodeInput } from "@/components/catalog/codes/code-input";
import { IconDisc } from "@/components/icons";
import { EmptyState } from "@/components/shell/empty-state";
import { Rows } from "@/components/ui/rows";
import { toast } from "@/components/ui/toast";
import { splitCodeList } from "@/lib/catalog/master/code-list";
import {
  codeInputId,
  formatMasterCode,
  MASTER_CODES,
  type MasterCode,
} from "@/lib/catalog/master/codes";
import { saveMasterCodes } from "@/lib/catalog/master/codes-actions";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import type { TitleCodesRow } from "@/lib/projects/title-codes";
import { cn } from "@/lib/utils";

const fr = { projectTitles };

const columns =
  "grid grid-cols-1 gap-x-3 gap-y-2 px-4 md:grid-cols-[minmax(0,1fr)_minmax(0,14rem)_minmax(0,14rem)]";

/**
 * « ISRC et ISWC » of a collective's titles: a line a title, its two codes in
 * their fields, saved alone. Entrée goes to the next title's same code; a
 * list pasted in a field fills the titles from there down, each code saved on
 * its own, the wrong ones left in their field with the reason. A title with
 * no sound at the Catalogue has nothing to write on. `canEdit` false: read.
 */
export function TitleCodes({
  views,
  rows,
  canEdit,
  canManage,
}: {
  views: ReactNode;
  rows: TitleCodesRow[];
  canEdit: boolean;
  canManage: boolean;
}) {
  const t = fr.projectTitles.board;
  const [refused, setRefused] = useState<
    Record<string, { text: string; error: string }>
  >({});
  const [, startTransition] = useTransition();
  const masters = rows.flatMap((row) => (row.masterId ? [row.masterId] : []));

  function paste(kind: MasterCode, masterId: string, text: string) {
    const from = masters.indexOf(masterId);
    const list = splitCodeList(text);
    const codes = list
      .slice(0, masters.length - from)
      .map((code, i) => ({ masterId: masters[from + i], code }));
    startTransition(async () => {
      const result = await saveMasterCodes({ kind, codes });
      if (!result.ok) return void toast.error(result.error);
      setRefused((before) => {
        const next = { ...before };
        for (const c of codes) delete next[`${kind}:${c.masterId}`];
        for (const r of result.refused)
          next[`${kind}:${r.masterId}`] = { text: r.code, error: r.error };
        return next;
      });
      const extra = list.length - codes.length;
      if (result.saved > 0)
        toast.success(
          t.codes.pasted(result.saved),
          extra > 0 ? { description: t.codes.tooMany(extra) } : undefined,
        );
    });
  }

  if (rows.length === 0)
    return (
      <div className="flex flex-col gap-[var(--stack-loose)]">
        <div>{views}</div>
        <EmptyState
          icon={IconDisc}
          title={t.empty.title}
          body={canManage ? t.empty.body : t.empty.readOnly}
        />
      </div>
    );

  const have = (kind: MasterCode) => rows.filter((row) => row[kind]).length;
  // One work recorded twice has one ISWC: said, never refused.
  const twin = (row: TitleCodesRow) =>
    row.iswc
      ? rows.find((r) => r.titleId !== row.titleId && r.iswc === row.iswc)
      : undefined;

  return (
    <div className="flex flex-col gap-[var(--stack-loose)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {views}
        <span className="text-body-sm text-[color:var(--text-secondary)]">
          {t.codes.count(have("isrc"), have("iswc"), rows.length)}
        </span>
      </div>
      <Rows label={t.codes.list}>
        <li
          aria-hidden
          className={cn(
            columns,
            "py-2.5 text-body-sm text-[color:var(--text-secondary)] max-md:hidden",
          )}
        >
          <span>{t.codes.title}</span>
          <span>ISRC</span>
          <span>ISWC</span>
        </li>
        {rows.map((row) => {
          const same = twin(row);
          return (
            <li key={row.titleId} className={cn(columns, "items-start py-3")}>
              <span className="flex min-w-0 flex-col md:min-h-10 md:justify-center">
                <span className="font-medium break-words">{row.label}</span>
                {row.artists && (
                  <span className="text-body-sm text-[color:var(--text-secondary)]">
                    {row.artists}
                  </span>
                )}
              </span>
              {row.masterId === null ? (
                <span className="text-body-sm text-[color:var(--text-tertiary)] md:col-span-2 md:flex md:min-h-10 md:items-center">
                  {t.codes.noSound}
                </span>
              ) : (
                MASTER_CODES.map((kind) => (
                  <Code
                    key={kind}
                    kind={kind}
                    masterId={row.masterId!}
                    title={row.label}
                    code={row[kind]}
                    canEdit={canEdit}
                    refused={refused[`${kind}:${row.masterId}`]}
                    next={masters[masters.indexOf(row.masterId!) + 1]}
                    note={
                      kind === "iswc" && same
                        ? t.codes.sameIswc(same.label)
                        : undefined
                    }
                    onPaste={(text) => paste(kind, row.masterId!, text)}
                  />
                ))
              )}
            </li>
          );
        })}
      </Rows>
    </div>
  );
}

function Code({
  kind,
  masterId,
  title,
  code,
  canEdit,
  refused,
  next,
  note,
  onPaste,
}: {
  kind: MasterCode;
  masterId: string;
  title: string;
  code: string | null;
  canEdit: boolean;
  refused?: { text: string; error: string };
  // The title under this one, where Entrée goes.
  next?: string;
  note?: string;
  onPaste: (text: string) => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {/* On a phone the columns have no head: each code says its name. */}
      <span
        aria-hidden
        className="text-body-sm text-[color:var(--text-secondary)] md:hidden"
      >
        {kind.toUpperCase()}
      </span>
      {canEdit ? (
        <CodeInput
          kind={kind}
          masterId={masterId}
          title={title}
          code={code}
          refused={refused}
          onEnter={() =>
            next && document.getElementById(codeInputId(kind, next))?.focus()
          }
          onPaste={(event) => {
            const text = event.clipboardData.getData("text");
            if (splitCodeList(text).length < 2) return;
            event.preventDefault();
            onPaste(text);
          }}
        />
      ) : (
        <span
          className={cn(
            "flex md:min-h-10 md:items-center",
            code ? "font-mono" : "text-[color:var(--text-tertiary)]",
          )}
        >
          {formatMasterCode(kind, code) || "–"}
        </span>
      )}
      {note && (
        <span className="text-caption text-[color:var(--text-secondary)]">
          {note}
        </span>
      )}
    </div>
  );
}
