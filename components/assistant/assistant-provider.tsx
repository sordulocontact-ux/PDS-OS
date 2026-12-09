"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "@/components/ui/toast";

import { AssistantLauncher } from "@/components/assistant/assistant-launcher";
import { keepChat, keptChat } from "@/components/assistant/chat-registry";
import type { SavedLink } from "@/components/assistant/draft-forms";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { splitBatch } from "@/lib/assistant/draft-batch";
import { draftsOf, type DraftProposal } from "@/lib/assistant/drafts";
import { assistant } from "@/lib/i18n/fr/assistant";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { assistant, dialogs };

// Heavy and rarely shown: the forms load when a draft is opened.
const DraftSheetBody = dynamic(
  () => import("@/components/assistant/draft-sheet-body"),
);

/** Where a conversation opened from a page comes from (MKT-C2-02): the
 * page to go back to and its trail — project, module, section, object. */
export type PoOrigin = { href: string; trail: string[] };

type AssistantContextValue = {
  /** Drafts saved in this tab, by tool call: the card shows the link. */
  saved: Record<string, SavedLink>;
  review: (toolCallId: string, proposal: DraftProposal) => void;
  /** A draft completed outside the review modal (a feedback sent from its card). */
  markSaved: (toolCallId: string, link: SavedLink) => void;
  launcherOpen: boolean;
  /** Opens or closes PO's bubble; opened, it listens in a new conversation
   * (Espace Espace). */
  setLauncherOpen: (open: boolean) => void;
  /** Opens the bubble; `voice: false` = typed, the dictation stays off (a
   * click is not a request to speak); `fresh` = a new conversation, else
   * the last one goes on. */
  openLauncher: (options: { voice: boolean; fresh: boolean }) => void;
  /** How the bubble opened: listening, in a new conversation. Its `key`
   * changes at every opening, so the conversation mounts again. */
  launcherMode: { voice: boolean; fresh: boolean; key: number };
  /** The page the conversation was opened from, if any. */
  origin: PoOrigin | null;
  setOrigin: (origin: PoOrigin | null) => void;
};

const AssistantContext = createContext<AssistantContextValue | null>(null);

export function useAssistant(): AssistantContextValue {
  const value = useContext(AssistantContext);
  if (!value) throw new Error("useAssistant outside AssistantProvider");
  return value;
}

/**
 * The home PO conversation (one per tab), PO's bubble (which keeps its
 * own), and the modal where a PO draft is reviewed and saved
 * (docs/ASSISTANT.md § 3 bis). The conversations are saved by
 * /api/assistant in the viewer's history (§ 2 ter), not here.
 */
export function AssistantProvider({
  launcher,
  children,
}: {
  // PO's bubble and Espace Espace, for a signed-in member only.
  launcher: boolean;
  children: ReactNode;
}) {
  // The tab's conversation (components/assistant/shared-chat.ts) ends with
  // the signed-in shell.
  useEffect(() => () => keepChat(null), []);
  const [saved, setSaved] = useState<Record<string, SavedLink>>({});
  const [launcherOpen, setOpen] = useState(false);
  const [launcherMode, setLauncherMode] = useState({
    voice: true,
    fresh: true,
    key: 0,
  });
  const openLauncher = useCallback(
    ({ voice, fresh }: { voice: boolean; fresh: boolean }) => {
      setLauncherMode((mode) => ({ voice, fresh, key: mode.key + 1 }));
      setOpen(true);
    },
    [],
  );
  const setLauncherOpen = useCallback(
    (open: boolean) => {
      if (open) openLauncher({ voice: true, fresh: true });
      else setOpen(false);
    },
    [openLauncher],
  );
  const [origin, setOrigin] = useState<PoOrigin | null>(null);
  const [reviewing, setReviewing] = useState<{
    toolCallId: string;
    proposal: DraftProposal;
  } | null>(null);

  const value = useMemo<AssistantContextValue>(
    () => ({
      saved,
      launcherOpen,
      setLauncherOpen,
      openLauncher,
      launcherMode,
      origin,
      setOrigin,
      review(toolCallId, proposal) {
        // Never two layers: the bubble's conversation gives way to the
        // panel (it is kept, and comes back with the bubble).
        setLauncherOpen(false);
        setReviewing({ toolCallId, proposal });
      },
      markSaved(toolCallId, link) {
        setSaved((previous) => ({ ...previous, [toolCallId]: link }));
      },
    }),
    [saved, launcherOpen, setLauncherOpen, openLauncher, launcherMode, origin],
  );

  // The draft after `toolCallId` in the same answer, not saved yet: an
  // artist, its titles and its project proposed together are reviewed one
  // after the other (UX test of 09/10/2026: six forms reopened by hand).
  function nextDraft(toolCallId: string, done: Record<string, SavedLink>) {
    for (const message of keptChat()?.messages ?? []) {
      const drafts = message.parts.flatMap((part) => {
        if (!("toolCallId" in part) || part.state !== "output-available")
          return [];
        return draftsOf(part.toolCallId, part.output);
      });
      if (!drafts.some((d) => d.toolCallId === toolCallId)) continue;
      // A draft of DraftBatchCard opened alone: the card brings the next one.
      const { single } = splitBatch(drafts);
      const at = single.findIndex((d) => d.toolCallId === toolCallId);
      if (at < 0) return null;
      return (
        single
          .slice(at + 1)
          .find(
            (d) => !done[d.toolCallId] && d.proposal.draft.kind !== "feedback",
          ) ?? null
      );
    }
    return null;
  }

  function onSaved(link: SavedLink) {
    if (!reviewing) return;
    const { toolCallId } = reviewing;
    const done = { ...saved, [toolCallId]: link };
    setSaved(done);
    const next = nextDraft(toolCallId, done);
    setReviewing(next);
    toast.success(
      next
        ? fr.assistant.drafts.savedNext(link.label, next.proposal.title)
        : `${fr.assistant.drafts.saved} : ${link.label}`,
    );
  }

  return (
    <AssistantContext.Provider value={value}>
      {children}
      {launcher && <AssistantLauncher />}
      <Dialog
        open={reviewing !== null}
        onOpenChange={(open) => !open && setReviewing(null)}
      >
        <DialogContent
          side="center"
          closeLabel={fr.dialogs.close}
          className="sm:max-w-[var(--dialog-width-medium)]"
        >
          {reviewing && (
            <DraftSheetBody
              // A new body per draft: forms start from its values.
              key={reviewing.toolCallId}
              proposal={reviewing.proposal}
              onSaved={onSaved}
              onCancel={() => setReviewing(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </AssistantContext.Provider>
  );
}
