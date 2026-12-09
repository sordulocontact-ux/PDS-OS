"use client";

import { useChat, type Chat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import {
  IconPlus,
  IconSparkle3,
  IconWindowExpandBottomRight,
  IconXmark,
} from "nucleo-sharp-essential";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { AssistantComposer } from "@/components/assistant/assistant-composer";
import { useAssistant } from "@/components/assistant/assistant-provider";
import { AssistantThread } from "@/components/assistant/assistant-thread";
import { questionOf, type Question } from "@/components/assistant/question";
import { QuestionOrComposer } from "@/components/assistant/question-panel";
import { newChat } from "@/components/assistant/shared-chat";
import { Button } from "@/components/ui/button";
import { FadeScroll } from "@/components/ui/fade-scroll";
import { PopoverClose, PopoverTitle } from "@/components/ui/popover";
import { conversationTitle } from "@/lib/assistant/conversation-title";
import { routes } from "@/lib/auth/redirects";
import { assistant } from "@/lib/i18n/fr/assistant";

const fr = { assistant };

// The bubble's conversation, kept for the tab: closed and opened again, it
// goes on where it was (a chat bubble, 30/11/2026); a draft reviewed in its
// modal does not lose it either.
let kept: Chat<UIMessage> | null = null;

function keep(chat: Chat<UIMessage>) {
  kept = chat;
  return chat;
}

/**
 * PO's bubble conversation (after Accordee's Quick Chat, Sacha 01/12/2026):
 * a head « PO / its title » with « Ouvrir en grand », « Nouvelle
 * conversation » and the close button; empty, PO's mark and a line in the
 * middle; then the thread, and the box at the foot. Bound to the page it
 * was started from (only the path travels, the server reads it). Loaded
 * when the bubble opens, with the AI SDK; saved in the history like any
 * other conversation.
 */
export default function LauncherConversation({
  voice = true,
  fresh = true,
}: {
  // Listening at once (Espace Espace); typed when opened by a click.
  voice?: boolean;
  // A new conversation (Espace Espace, the « + »); else the last one.
  fresh?: boolean;
}) {
  const t = fr.assistant;
  const page = usePathname();
  const { setLauncherOpen } = useAssistant();
  const [chat, setChat] = useState(() =>
    !fresh && kept ? kept : keep(newChat({ page })),
  );
  const {
    messages,
    sendMessage,
    regenerate,
    status,
    stop,
    error,
    addToolOutput,
  } = useChat({
    chat,
  });
  const busy = status === "submitted" || status === "streaming";
  const title = conversationTitle(messages);

  function ask(question: Question) {
    if (!busy) void sendMessage(questionOf(question));
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex h-13 shrink-0 items-center gap-1 border-b border-[color:var(--border-hairline)] pr-2 pl-4">
        <PopoverTitle className="flex min-w-0 flex-1 items-center gap-1.5 text-body-sm">
          <span className="shrink-0 text-[color:var(--text-secondary)]">
            {t.launcher.title}
          </span>
          <span aria-hidden className="text-[color:var(--text-tertiary)]">
            /
          </span>
          <span className="truncate font-medium text-[color:var(--text-primary)]">
            {title ?? t.launcher.newTitle}
          </span>
        </PopoverTitle>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setChat(keep(newChat({ page })))}
          disabled={busy || messages.length === 0}
          aria-label={t.clear}
          title={t.clear}
        >
          <IconPlus aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          nativeButton={false}
          // Saved after each answer: the page reopens it from the history.
          render={
            <Link
              href={
                title ? routes.assistantConversation(chat.id) : routes.assistant
              }
              onClick={() => setLauncherOpen(false)}
            />
          }
          aria-label={t.launcher.expand}
          title={t.launcher.expand}
        >
          <IconWindowExpandBottomRight aria-hidden />
        </Button>
        <PopoverClose
          render={
            <Button variant="ghost" size="icon-sm" title={t.launcher.close} />
          }
        >
          <IconXmark aria-hidden />
          <span className="sr-only">{t.launcher.close}</span>
        </PopoverClose>
      </header>

      {messages.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-8 text-center">
          <IconSparkle3 aria-hidden className="mb-1 size-6" />
          <p className="font-display text-display-sm text-balance text-foreground">
            {t.launcher.emptyTitle}
          </p>
          <p className="text-body-sm text-balance text-[color:var(--text-secondary)]">
            {t.launcher.emptyText}
          </p>
        </div>
      ) : (
        <FadeScroll>
          <AssistantThread
            messages={messages}
            status={status}
            error={error}
            onRetry={() => void regenerate()}
            className="px-4 py-4"
          />
        </FadeScroll>
      )}

      <div className="flex shrink-0 flex-col gap-2 px-3 pb-3">
        <QuestionOrComposer
          messages={messages}
          busy={busy}
          addToolOutput={addToolOutput}
        >
          <AssistantComposer
            onAsk={ask}
            onStop={() => void stop()}
            busy={busy}
            compact
            voiceFirst={voice}
            autoFocus
          />
        </QuestionOrComposer>
        <p className="text-center text-caption text-[color:var(--text-tertiary)]">
          {t.disclaimer}
        </p>
      </div>
    </div>
  );
}
