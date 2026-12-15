import type { TalkEntry } from "@/lib/brief-talk/types";
import type { TalkWords } from "@/lib/i18n/fr/brief-talk";
import { cn } from "@/lib/utils";

import { PoItem, PoList, PoText } from "./po-text";
import { UserBubble } from "./user-bubble";

function Edited({ w, className }: { w: TalkWords; className?: string }) {
  return (
    <span
      className={cn("text-micro text-[color:var(--text-tertiary)]", className)}
    >
      {w.thread.edited}
    </span>
  );
}

function Mine({
  children,
  edited,
  w,
}: {
  children: React.ReactNode;
  edited?: boolean;
  w: TalkWords;
}) {
  return (
    <div className="flex flex-col items-end gap-0.5 pl-12 max-sm:pl-6">
      <span className="sr-only">{w.thread.you} : </span>
      {children}
      {edited && <Edited w={w} className="pr-2" />}
    </div>
  );
}

/**
 * The thread of a brief in conversation (proto brief-questions, version
 * 13): PO in running text, the person's answers in bubbles on the right,
 * rebuilt from what is recorded (lib/brief-talk/engine.ts) — an answer
 * changed in its place, « modifié » under it. A bubble opens its question
 * again (`onOpen`); `document` is the Brief read back, at the bottom.
 */
export function TalkThread({
  entries,
  intro,
  start,
  lead,
  preface,
  document,
  onOpen,
  topicOf,
  w,
}: {
  entries: TalkEntry[];
  // « J'ai écouté l'échange du … » (said only when there is a recap).
  intro: string;
  // « Quelques questions pour écrire le Brief. » (no recap).
  start: string;
  // Said first (a change asked by the direction).
  lead?: string | null;
  // Said before the recap: what was decided before (« Décidé au Cadrage »).
  preface?: {
    title: string;
    items: Array<{ key: string; topic: string; text: string }>;
  } | null;
  document: React.ReactNode;
  onOpen?: (key: string) => void;
  topicOf: (key: string) => string;
  w: TalkWords;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <span className="sr-only">{w.thread.po} : </span>
      {lead && <PoText size="md">{lead}</PoText>}
      {preface && preface.items.length > 0 && (
        <PoText size="md">
          <p>{preface.title}</p>
          <PoList>
            {preface.items.map((item) => (
              <PoItem key={item.key}>
                <span className="text-[color:var(--text-secondary)]">
                  {item.topic} :
                </span>{" "}
                {item.text}
              </PoItem>
            ))}
          </PoList>
        </PoText>
      )}
      {entries.map((e, i) => {
        switch (e.kind) {
          case "intro":
            return (
              <PoText key="intro" size="md">
                {e.items.length > 0 ? (
                  <>
                    <p>{intro}</p>
                    <PoList>
                      {e.items.map((item) => (
                        <PoItem key={item.key}>
                          <span className="text-[color:var(--text-secondary)]">
                            {item.topic} :
                          </span>{" "}
                          {item.text}
                          {item.edited && (
                            <>
                              {" "}
                              <Edited w={w} />
                            </>
                          )}
                        </PoItem>
                      ))}
                    </PoList>
                    {e.count > 0 && <p>{w.thread.missing(e.count)}</p>}
                  </>
                ) : (
                  <p>{start}</p>
                )}
              </PoText>
            );
          case "confirmed":
            return (
              <Mine key="confirmed" w={w}>
                <UserBubble size="md">{w.thread.confirmed}</UserBubble>
              </Mine>
            );
          case "answer":
            return (
              <div key={e.key} className="flex flex-col gap-4">
                <PoText size="md" tone="asked">
                  <p>{e.question}</p>
                </PoText>
                <Mine edited={e.edited} w={w}>
                  <UserBubble
                    size="md"
                    label={
                      e.passed
                        ? w.thread.reply(topicOf(e.key))
                        : w.thread.answer(topicOf(e.key))
                    }
                    onClick={onOpen ? () => onOpen(e.key) : undefined}
                  >
                    {e.passed ? (
                      w.thread.passed
                    ) : e.items ? (
                      <PoList>
                        {e.items.map((item, j) => (
                          <PoItem key={`${j}-${item}`}>{item}</PoItem>
                        ))}
                      </PoList>
                    ) : (
                      e.text
                    )}
                  </UserBubble>
                </Mine>
              </div>
            );
          case "repose":
            return (
              <PoText key={`repose-${i}`} size="md">
                <p>{w.thread.repose(e.count)}</p>
              </PoText>
            );
          case "document":
            return (
              <div
                key="document"
                data-talk-document=""
                tabIndex={-1}
                className="flex flex-col gap-4 outline-none"
              >
                <PoText size="md">
                  <p>{w.thread.document}</p>
                </PoText>
                {document}
              </div>
            );
        }
      })}
    </div>
  );
}
