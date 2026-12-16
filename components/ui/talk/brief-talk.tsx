"use client";

import { BRIEF_LOOK, type BriefLook } from "@/lib/brief-talk/look";

import type { BriefTalkProps } from "./brief-talk-props";
import { BriefTalkThread } from "./brief-talk-thread";
import { BriefTalkTiles } from "./brief-talk-tiles";
import { useTalk } from "./use-talk";

/**
 * A brief written with PO (Cadrage, Brief de sortie): one controller
 * (`useTalk` on the engine, lib/brief-talk/), two presentations — `tiles`,
 * one screen at a time in the page (proto version 10), `thread`, the
 * conversation with the panel at the bottom (version 13). The choice is
 * one value, `BRIEF_LOOK` (lib/brief-talk/look.ts); `look` only for a test
 * of the other one.
 */
export function BriefTalk({
  look = BRIEF_LOOK,
  handlers,
  initialKey = null,
  ...props
}: BriefTalkProps & { look?: BriefLook }) {
  const talk = useTalk(props.questions, handlers, initialKey);
  return look === "thread" ? (
    <BriefTalkThread talk={talk} {...props} />
  ) : (
    <BriefTalkTiles talk={talk} {...props} />
  );
}
