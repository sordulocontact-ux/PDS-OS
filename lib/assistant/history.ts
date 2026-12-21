import "server-only";

import { pruneMessages, type ModelMessage, type UIMessage } from "ai";

import { isAssistantSheetType } from "@/lib/assistant/image-rules";

/**
 * What PO resends to the model at every step and every turn, kept small
 * (token audit of 21/12/2026). The tab holds the whole conversation and the
 * model reads it again each time: the answers stay, but what served only to
 * write them goes.
 */

// Tools whose result a later turn may build on (a proposal the member asks
// to change, a question waiting for its answer): never pruned.
const KEPT_TOOLS = (name: string) =>
  name === "ask_user" || name.startsWith("propose_");

// Images read again with the next question: the last two that carried some.
const RECENT_IMAGE_MESSAGES = 2;

/**
 * The results of the tools of earlier turns are dropped (the model rereads
 * through a function, as its rules say: « pour toute question sur les
 * données, appelle d'abord une fonction »), and so is its reasoning. The
 * turn being answered, with a question of PO waiting for its answer, is
 * left whole.
 */
export function withoutOldToolResults(
  messages: ModelMessage[],
  toolNames: string[],
): ModelMessage[] {
  const lastUser = messages.findLastIndex((m) => m.role === "user");
  if (lastUser <= 0) return messages;
  const pruned = pruneMessages({
    messages: messages.slice(0, lastUser),
    reasoning: "all",
    toolCalls: [
      { type: "all", tools: toolNames.filter((name) => !KEPT_TOOLS(name)) },
    ],
  });
  return [...pruned, ...messages.slice(lastUser)];
}

/**
 * Images (not tables, which travel as text) of questions older than the last
 * two that had some are replaced by a note: each one would be read again
 * at every later step. Done before the bytes are fetched, so they are not
 * even downloaded.
 */
export function withoutOldImages(messages: UIMessage[]): UIMessage[] {
  const isImage = (part: UIMessage["parts"][number]) =>
    part.type === "file" && !isAssistantSheetType(part.mediaType);
  const withImages = messages.flatMap((m, i) =>
    m.role === "user" && m.parts.some(isImage) ? [i] : [],
  );
  const old = new Set(withImages.slice(0, -RECENT_IMAGE_MESSAGES));
  if (old.size === 0) return messages;
  return messages.map((m, i) =>
    old.has(i)
      ? {
          ...m,
          parts: m.parts.map((part) =>
            isImage(part)
              ? {
                  type: "text" as const,
                  text: "[image d'un échange plus ancien]",
                }
              : part,
          ),
        }
      : m,
  );
}

/**
 * Anthropic's prompt cache for the steps of one answer: the breakpoint sits
 * on the last message, so step 2 and the following read the conversation
 * and the results so far from the cache (10 % of the price) instead of
 * paying them again. Only one message carries it at a time: the previous
 * ones are cleared (4 breakpoints at most, the rules already take one).
 */
export function cacheUpToLastMessage(messages: ModelMessage[]): ModelMessage[] {
  return messages.map((message, index) => {
    const others = { ...message.providerOptions };
    delete others.anthropic;
    const providerOptions =
      index === messages.length - 1
        ? { ...others, anthropic: { cacheControl: { type: "ephemeral" } } }
        : others;
    return { ...message, providerOptions } as ModelMessage;
  });
}
