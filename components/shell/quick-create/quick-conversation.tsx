"use client";

import { useEffect } from "react";

import { useAssistant } from "@/components/assistant/assistant-provider";

/** « Nouvelle conversation »: PO's bubble opens on a new conversation,
 * typed (a click is not a request to speak), its field focused. Nothing of
 * its own: the bubble is the assistant's. */
export function QuickConversation({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { openLauncher } = useAssistant();
  useEffect(() => {
    if (!open) return;
    openLauncher({ voice: false, fresh: true });
    onClose();
  }, [open, openLauncher, onClose]);
  return null;
}
