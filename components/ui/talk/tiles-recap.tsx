"use client";

import { IconCheck, IconPenWriting2 } from "nucleo-sharp-essential";

import { AnswerTiles } from "@/components/ui/answer-tiles";
import type { PanelRowModel } from "@/lib/brief-talk/panel";
import type { TalkOrigin, TalkQuestion } from "@/lib/brief-talk/types";
import type { TalkWords } from "@/lib/i18n/fr/brief-talk";

import type { BriefTalkProps } from "./brief-talk-props";
import { PoItem, PoList } from "./po-text";
import { TilesActions } from "./tiles-actions";
import { tileIcon } from "./tile-icon";
import type { Talk } from "./use-talk";

const short = (s: string, n = 60) =>
  s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s;

export function Lines({
  items,
  w,
}: {
  items: Array<{ key: string; topic: string; text: string; list?: string[] | null; edited?: boolean }>;
  w: TalkWords;
}) {
  return (
    <dl className="flex flex-col border-t border-[color:var(--border-hairline)]">
      {items.map((x) => (
        <div
          key={x.key}
          className="grid grid-cols-[12rem_minmax(0,1fr)] gap-4 border-b border-[color:var(--border-hairline)] py-3 text-body-lg max-sm:grid-cols-1 max-sm:gap-1"
        >
          <dt className="text-body-md text-[color:var(--text-secondary)]">
            {x.topic}
          </dt>
          <dd className="font-medium break-words">
            {x.list && x.list.length > 1 ? (
              <PoList>
                {x.list.map((item, i) => (
                  <PoItem key={`${i}-${item}`}>{item}</PoItem>
                ))}
              </PoList>
            ) : (
              x.text
            )}
            {x.edited && (
              <span className="ml-2 text-micro font-normal text-[color:var(--text-tertiary)]">
                {w.thread.edited}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** What was decided before (« Décidé au Cadrage »), line by line: on the
 * recap, or above the first question when PO understood nothing. */
export function TilesPreface({
  preface,
  w,
}: {
  preface: NonNullable<BriefTalkProps["preface"]>;
  w: TalkWords;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-caption font-semibold text-[color:var(--text-tertiary)]">
        {preface.title.replace(/\s*:$/, "")}
      </p>
      <Lines
        items={preface.items.map((x) => ({ ...x, list: x.text.split(" ; ") }))}
        w={w}
      />
    </div>
  );
}

/**
 * The first screen in tiles (proto brief-questions, version 10): what the
 * Cadrage decided (the Brief de sortie), what PO understood, line by line
 * under hairlines, then two large tiles « Oui, c'est ça » / « Corriger… ».
 */
export function TilesRecap({
  talk,
  intro,
  preface,
  bar = null,
  w,
}: {
  talk: Talk;
  intro: TalkOrigin;
  preface?: BriefTalkProps["preface"];
  // The bar of segments, when the brief has screens before this one.
  bar?: React.ReactNode;
  w: TalkWords;
}) {
  const { state } = talk;
  const heading = "text-caption font-semibold text-[color:var(--text-tertiary)]";
  return (
    <div className="flex flex-col gap-6">
      {bar}
      <div className="flex flex-col gap-2">
        <h2 className="text-display-md text-balance">
          {w.tiles.recapTitle(intro)}
        </h2>
        <p className="text-body-lg text-[color:var(--text-tertiary)]">
          {w.tiles.source(intro, state.remaining)}
        </p>
      </div>
      {preface && preface.items.length > 0 && (
        <div className="flex flex-col gap-2">
          <TilesPreface preface={preface} w={w} />
          <p className={`${heading} pt-4`}>{w.tiles.understood}</p>
        </div>
      )}
      <Lines
        items={state.recap.map((q) => ({
          key: q.key,
          topic: q.topic,
          text: q.text ?? "",
          list: q.items,
          edited: q.edited,
        }))}
        w={w}
      />
      <AnswerTiles
        label={w.panel.recap}
        tiles={[
          {
            key: "yes",
            label: w.panel.recapYes,
            icon: <IconCheck />,
            onSelect: () =>
              state.recapConfirmed ? talk.back() : talk.confirm(),
          },
          {
            key: "fix",
            label: state.recapCorrected
              ? w.panel.recapFixMore
              : w.panel.recapFix,
            icon: <IconPenWriting2 />,
            onSelect: () => talk.pick(false),
          },
        ]}
      />
    </div>
  );
}

/** « Corriger… » / « Modifier » in tiles: one topic each, its answer under
 * it; the question opens with that answer already chosen. */
export function TilesPick({
  talk,
  all,
  w,
}: {
  talk: Talk;
  all: boolean;
  w: TalkWords;
}) {
  const topics = talk.pickList(all);
  const asRow = (q: TalkQuestion): PanelRowModel => ({
    key: "topic",
    label: q.text ?? q.topic,
    sub: null,
    current: false,
    checked: null,
    strong: false,
    act: { type: "keep" },
  });
  return (
    <div
      className="flex flex-col gap-6"
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.preventDefault();
        talk.back();
      }}
    >
      <h2 className="text-display-md text-balance">
        {all ? w.panel.pickAll : w.panel.pickWrong}
      </h2>
      <AnswerTiles
        label={all ? w.panel.pickAll : w.panel.pickWrong}
        dense={topics.length > 6}
        tiles={topics.map((q) => ({
          key: q.key,
          label: q.topic,
          sub: q.text
            ? short(q.text)
            : q.required
              ? w.panel.toAnswer
              : w.panel.nothing,
          icon: tileIcon(q, asRow(q)),
          onSelect: () => talk.open(q.key),
        }))}
      />
      <TilesActions onPrevious={talk.back} busy={talk.busy} w={w} />
    </div>
  );
}
