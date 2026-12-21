"use client";

import { useRef, useState } from "react";

import { talkWords } from "@/lib/i18n/fr/brief-talk";
import { cn } from "@/lib/utils";

import type { BriefTalkLookProps } from "./brief-talk-props";
import { PoText } from "./po-text";
import { gridKeys } from "./tiles-grid-keys";
import { DECIDED_KEY, OPENING_KEY, RECAP_KEY, tilesBar } from "./tiles-bar";
import { TilesDecided } from "./tiles-decided";
import { TilesOpening } from "./tiles-opening";
import { TilesQuestion } from "./tiles-question";
import { TilesPick, TilesRecap } from "./tiles-recap";
import { useTilesFrame } from "./use-tiles-frame";

const w = talkWords;

/**
 * The presentation in tiles of a brief (proto brief-questions, version 10,
 * Sacha 14/12/2026: « essaie de coder les tuiles »), in the page, from its
 * top: one screen at a time in one column of 768 px, the same on every
 * screen (Sacha 17/12/2026) — the brief's own first step when it has one
 * (`opening`, the Stratégie's « Démarrer »: the only screen until done),
 * what was decided before when the brief has some (`preface`, the Brief de
 * sortie, 16/12/2026: one screen, one answer, while no question is answered
 * or passed), what PO understood to confirm (none: the first question at
 * once), one question per screen with its answers in tiles — or the brief's
 * own screen (`screens`, the Planche at the column's width) — then « Votre
 * Brief est prêt. », the Brief read back and the brief's own end. The same
 * controller as the conversation (`useTalk`): same questions, writes,
 * recap, « modifié », coming back where one left.
 */
export function BriefTalkTiles({
  talk,
  intro,
  lead,
  preface,
  screens,
  opening,
  document,
  end,
  after,
  tall = true,
  frameOnOpen,
  dockId,
}: BriefTalkLookProps) {
  const root = useRef<HTMLDivElement>(null);
  const { state, override, shown } = talk;
  const hasPreface = Boolean(preface && preface.items.length > 0);
  // What was decided before: derived on arrival from what is answered,
  // never recorded (a reload before any answer shows it again).
  const [decided, setDecided] = useState(
    () =>
      hasPreface &&
      !override &&
      state.phase !== "end" &&
      state.asked.length === 0,
  );
  // The first step: the screen until done, then opened again by its
  // segment (or on arrival when the page asks it).
  const [reopened, setReopened] = useState(Boolean(opening?.shown));
  const first = opening && (!opening.done || reopened) ? opening : null;
  const ending = state.phase === "end" && !override;
  const screen = first
    ? "opening"
    : decided
      ? "decided"
      : ending
        ? "end"
        : override?.mode === "pick"
          ? `pick-${override.all}`
          : shown
            ? `${override?.mode ?? "q"}-${shown.key}-${talk.draft.sub}`
            : "recap";
  const framed = frameOnOpen ?? tall;
  useTilesFrame(root, screen, framed);
  // The screen the page opened on is not focused when the page is not
  // framed on opening: it stays at its top.
  const [opening0] = useState(screen);
  const own = shown && screen !== "decided" ? screens?.[shown.key] : undefined;
  const bar = tilesBar({
    talk,
    opening,
    decidedTopic: hasPreface
      ? (preface?.title.replace(/\s*:$/, "") ?? null)
      : null,
    decided,
    w,
    onGo: (key) => {
      if (key === OPENING_KEY) return setReopened(true);
      setReopened(false);
      setDecided(key === DECIDED_KEY);
      if (key === DECIDED_KEY) return;
      if (key === RECAP_KEY) return talk.showRecap();
      talk.goTo(key);
    },
  });
  // The bar on the screens before the questions only when the brief has
  // some of its own (the Cadrage's recap keeps none).
  const leadBar = opening || hasPreface;

  const ended = ending ? end() : null;
  let body: React.ReactNode;
  if (first)
    body = (
      <TilesOpening
        opening={first}
        bar={bar(OPENING_KEY)}
        onClose={() => setReopened(false)}
        w={w}
      />
    );
  else if (decided && preface)
    body = (
      <TilesDecided
        preface={preface}
        bar={bar(DECIDED_KEY)}
        onDone={() => setDecided(false)}
        w={w}
      />
    );
  else if (ending)
    body = (
      <div className="flex flex-col gap-6">
        <h2
          data-talk-document=""
          tabIndex={-1}
          className="text-display-md outline-none"
        >
          {w.tiles.ready}
        </h2>
        {document(talk.open, () => talk.pick(true))}
        {ended && (
          <div
            // Docked on a phone, unless something follows it (the planning).
            className={cn(
              !after && "max-sm:sticky max-sm:bottom-0 max-sm:-mx-4",
            )}
          >
            {ended}
          </div>
        )}
      </div>
    );
  else if (override?.mode === "pick")
    body = <TilesPick talk={talk} all={override.all} w={w} />;
  else if (shown)
    body = (
      <TilesQuestion
        key={screen}
        talk={talk}
        q={shown}
        screen={own}
        bar={bar(shown.key)}
        focus={framed || screen !== opening0}
        before={hasPreface ? () => setDecided(true) : null}
        w={w}
      />
    );
  else
    body = (
      <TilesRecap
        talk={talk}
        intro={intro}
        bar={leadBar ? bar(RECAP_KEY) : null}
        w={w}
      />
    );

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div
        ref={root}
        id={dockId}
        tabIndex={dockId ? -1 : undefined}
        onKeyDown={gridKeys}
        // One column for every screen, the Brief read back and the Planche
        // included (Sacha 17/12/2026: 768 px, the bar the same everywhere);
        // the Brief read back on the left, under the page's title (Sacha
        // 17/12/2026, « Votre Brief est prêt » aligned with the header).
        className={cn(
          "flex w-full max-w-3xl min-w-0 flex-col gap-6 outline-none",
          !ending && "mx-auto",
        )}
      >
        {lead && <PoText size="md">{lead}</PoText>}
        {body}
      </div>
      {ending && after ? (
        <div className="w-full max-w-3xl pt-2">{after}</div>
      ) : null}
    </div>
  );
}
