"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import { useShowSplitLinks } from "@/components/legal/splits/split-actions";
import { usePublishResult } from "@/components/shell/module/result-banner";
import { toast } from "@/components/ui/toast";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { proposeSplit, saveSplitDraft } from "@/lib/legal/splits/actions";
import {
  draftErrors,
  entriesOf,
  pointsOf,
  totalOf,
  type SplitDraft,
} from "@/lib/legal/splits/draft";
import { missMended, type SendMiss } from "@/lib/legal/splits/send-check";
import { FULL } from "@/lib/legal/splits/shares";

const fr = { legalDocuments, legalSplits };

/**
 * The editor's two gestures (spec PDS of 15/12/2026, § 5): « Enregistrer en
 * brouillon » (under 100 % saved, what is left said; above, refused) and
 * « Envoyer pour confirmation » (the draft saved, then sent at exactly
 * 100 %, a link per right holder outside the house). Misses are shown on
 * trying only, each on its field, counted, focus on the first; what only
 * the server knows (an address missing) comes back line by line.
 */
export function useSplitSubmit({
  projectId,
  masterId,
  title,
  draft,
  withNote,
  onDone,
}: {
  projectId: string;
  masterId: string;
  title: string;
  draft: SplitDraft;
  withNote: boolean;
  onDone: () => void;
}) {
  const [tried, setTried] = useState<{ n: number; sending: boolean } | null>(
    null,
  );
  const [failure, setFailure] = useState<string | null>(null);
  const [misses, setMisses] = useState<SendMiss[]>([]);
  const [pending, startTransition] = useTransition();
  const [sendingNow, setSendingNow] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const showLinks = useShowSplitLinks();
  const publish = usePublishResult();
  // Once tried, the errors follow what is corrected.
  const errors = tried ? draftErrors(draft, withNote, tried.sending) : null;

  useEffect(() => {
    if (!tried) return;
    root.current
      ?.querySelector<HTMLElement>(
        '[aria-invalid="true"], [data-invalid="true"]',
      )
      ?.focus({ preventScroll: false });
  }, [tried]);

  function submit(sending: boolean) {
    setFailure(null);
    setMisses([]);
    const found = draftErrors(draft, withNote, sending);
    setTried((t) => ({ n: (t?.n ?? 0) + 1, sending }));
    if (found.count > 0) return;
    setSendingNow(sending);
    startTransition(async () => {
      const saved = await saveSplitDraft({
        projectId,
        masterId,
        note: draft.note,
        lines: entriesOf(draft),
      });
      if (!saved.ok) return setFailure(saved.error);
      if (!sending) {
        const total = totalOf(draft);
        toast.success(
          total < FULL
            ? fr.legalSplits.editor.savedRest(pointsOf(FULL - total))
            : fr.legalSplits.editor.saved,
        );
        return onDone();
      }
      const sent = await proposeSplit(projectId, saved.data);
      if (!sent.ok) {
        // Saved as a draft: what stops the sending, line by line.
        if (sent.misses) return setMisses(sent.misses);
        return setFailure(sent.error);
      }
      showLinks(title, sent.data, `${fr.legalDocuments.split.proposed}.`);
      publish(sent, undefined, { toast: false });
      onDone();
    });
  }

  // Mended since the server said it: gone at once.
  const lines = draft.creators.map((c) => ({ ...c, house: false }));
  const left = misses.filter(
    (m) => m.kind !== "noContact" || !missMended(m, lines),
  );

  return {
    root,
    errors,
    failure:
      failure ??
      (left.length ? fr.legalSplits.send.blocked(left.length) : null),
    misses: left,
    emailAdded: (contactId: string) =>
      setMisses((list) => list.filter((m) => m.contactId !== contactId)),
    pending,
    sendingNow,
    saveDraft: () => submit(false),
    send: () => submit(true),
  };
}
