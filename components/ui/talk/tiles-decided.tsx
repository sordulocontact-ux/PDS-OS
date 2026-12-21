"use client";

import { IconCheck } from "nucleo-sharp-essential";

import { AnswerTiles } from "@/components/ui/answer-tiles";
import type { TalkWords } from "@/lib/i18n/fr/brief-talk";

import type { BriefTalkProps } from "./brief-talk-props";
import { Lines } from "./tiles-recap";

/**
 * What was decided before the brief (the Cadrage's decisions, for the Brief
 * de sortie; Sacha 16/12/2026), as the first screen in tiles: one line per
 * subject under hairlines, then the one answer « Oui, c'est ça ». Nothing is
 * recorded: the screen shows while no question is answered or passed, and
 * the answer moves on to the first question.
 */
export function TilesDecided({
  preface,
  bar,
  onDone,
  w,
}: {
  preface: NonNullable<BriefTalkProps["preface"]>;
  // The bar of segments: this screen is one of the way (Sacha 17/12/2026).
  bar: React.ReactNode;
  onDone: () => void;
  w: TalkWords;
}) {
  return (
    <div className="flex flex-col gap-6">
      {bar}
      <h2 className="text-display-md text-balance">
        {preface.title.replace(/\s*:$/, "")}
      </h2>
      <Lines
        items={preface.items.map((x) => ({ ...x, list: x.text.split(" ; ") }))}
        w={w}
      />
      <AnswerTiles
        label={w.panel.recap}
        columns={1}
        tiles={[
          {
            key: "yes",
            label: w.panel.recapYes,
            icon: <IconCheck />,
            onSelect: onDone,
          },
        ]}
      />
    </div>
  );
}
