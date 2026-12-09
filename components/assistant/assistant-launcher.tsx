"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { useAssistant } from "@/components/assistant/assistant-provider";
import { PoBubble } from "@/components/assistant/po-bubble";
import {
  BUBBLE_EDGE,
  BUBBLE_SIZE,
  useBubblePlace,
} from "@/components/assistant/use-bubble-place";
import { useKeyShortcut } from "@/components/shell/shortcuts/use-key-shortcut";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { routes } from "@/lib/auth/redirects";
import { assistant } from "@/lib/i18n/fr/assistant";

const fr = { assistant };

// The conversation and the AI SDK load when the bubble opens, never with
// every page (page loads audit, 27/10/2026).
const LauncherConversation = dynamic(
  () => import("@/components/assistant/launcher-conversation"),
);

// The toasts rise above the bubble when it rests under them (bottom right).
const TOAST_ZONE = 160;
const TOAST_GAP = 8;

/**
 * PO's bubble (Ibé, 30/11/2026), on every page but PO's own: a click opens
 * a conversation beside it, which stays open while the page is used (no
 * veil) and goes on when opened again. Espace Espace by default (Paramètres
 * › Raccourcis clavier) opens it on a new conversation, the dictation
 * already listening. PO knows the page it was opened from
 * (docs/ASSISTANT.md § 2 bis).
 */
export function AssistantLauncher() {
  const t = fr.assistant.launcher;
  const { launcherOpen, setLauncherOpen, openLauncher, launcherMode } =
    useAssistant();
  const pathname = usePathname();
  const bubbleRef = useRef<HTMLButtonElement>(null);
  const bubble = useBubblePlace();
  const { rest, viewport, place } = bubble;
  // The conversation page has its own field at the bottom.
  const onPoPage =
    pathname === routes.assistant ||
    pathname.startsWith(`${routes.assistant}/`);
  const shown = !onPoPage && rest !== null;

  useKeyShortcut("assistant", () => setLauncherOpen(true), {
    enabled: !onPoPage,
  });

  // Leaving for PO's page closes the bubble's conversation.
  useEffect(() => {
    if (onPoPage) setLauncherOpen(false);
  }, [onPoPage, setLauncherOpen]);

  useEffect(() => {
    const root = document.documentElement;
    const under =
      shown &&
      viewport &&
      place.side === "right" &&
      rest.y > viewport.h - TOAST_ZONE;
    const clear = () => {
      root.style.removeProperty("--po-bubble-clearance");
    };
    if (!under) return clear();
    root.style.setProperty(
      "--po-bubble-clearance",
      `${viewport.h - rest.y - BUBBLE_EDGE + TOAST_GAP}px`,
    );
    return clear;
  }, [shown, viewport, place.side, rest]);

  // Low on the screen it opens upwards, high it opens downwards.
  const low = !rest || !viewport || rest.y + BUBBLE_SIZE / 2 > viewport.h / 2;

  return (
    <Popover
      open={launcherOpen && shown}
      modal={false}
      onOpenChange={(open, details) => {
        // Stays open while the page is used: only Échap and « Fermer ».
        if (
          !open &&
          (details.reason === "outside-press" || details.reason === "focus-out")
        )
          return;
        setLauncherOpen(open);
      }}
    >
      {shown && (
        <PoBubble
          ref={bubbleRef}
          bubble={bubble}
          open={launcherOpen}
          label={t.bubble}
          onClick={() =>
            launcherOpen
              ? setLauncherOpen(false)
              : openLauncher({ voice: false, fresh: false })
          }
        />
      )}
      <PopoverContent
        anchor={bubbleRef}
        side={low ? "top" : "bottom"}
        align={place.side === "right" ? "end" : "start"}
        sideOffset={12}
        finalFocus={bubbleRef}
        // A tall panel, after Accordee's Quick Chat (01/12/2026): the head,
        // the thread and the box are the conversation's own.
        className="h-[min(40rem,var(--available-height))] max-h-[var(--available-height)] w-[min(28rem,calc(100vw-2rem))] p-0 shadow-elevation-2"
      >
        {/* Mounted per opening: a new conversation listens at once, the
            last one comes back as it was. */}
        {launcherOpen && (
          <LauncherConversation
            key={launcherMode.key}
            voice={launcherMode.voice}
            fresh={launcherMode.fresh}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}
