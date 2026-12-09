"use client";

import { useChat } from "@ai-sdk/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { AssistantComposer } from "@/components/assistant/assistant-composer";
import { questionOf, type Question } from "@/components/assistant/question";
import { useSharedChat } from "@/components/assistant/shared-chat";
import { shortcutText } from "@/components/shell/shortcuts/shortcut-keys";
import { useShortcuts } from "@/components/shell/shortcuts/shortcuts-provider";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/auth/redirects";
import { assistant } from "@/lib/i18n/fr/assistant";

const fr = { assistant };

/**
 * The PO box of the home page (Figma "Desktop - 11"): a question opens the
 * conversation page, where the tab's shared conversation goes on
 * (docs/ASSISTANT.md § 2). PO's bubble has its own (bubble-conversation.tsx).
 */
export function AssistantPanel() {
  const t = fr.assistant;
  const { shortcuts } = useShortcuts();
  const router = useRouter();
  const { messages, sendMessage, status, stop } = useChat({
    chat: useSharedChat(),
  });
  const busy = status === "submitted" || status === "streaming";

  function ask(question: Question) {
    if (busy) return;
    void sendMessage(questionOf(question));
    router.push(routes.assistant);
  }

  return (
    <section aria-label={t.title} className="flex flex-col gap-3">
      {messages.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href={routes.assistant} />}
          className="self-center"
        >
          {t.conversation.resume}
        </Button>
      )}
      <AssistantComposer onAsk={ask} onStop={() => void stop()} busy={busy} />
      <p className="text-center text-caption text-muted-foreground">
        {t.disclaimer}
        <br />
        {t.launcher.hint(shortcutText(shortcuts.assistant))}
      </p>
    </section>
  );
}
