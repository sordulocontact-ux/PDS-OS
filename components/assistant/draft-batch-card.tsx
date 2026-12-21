"use client";

import Link from "next/link";
import { IconChevronLeft, IconChevronRight } from "nucleo-sharp-essential";
import { useState, useTransition } from "react";

import { useAssistant } from "@/components/assistant/assistant-provider";
import { DraftBody } from "@/components/assistant/draft-card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "@/components/ui/toast";
import { batchWarnings, type BatchDraft } from "@/lib/assistant/draft-batch";
import { saveDraftAsProposed } from "@/lib/assistant/draft-batch-actions";
import type { DraftProposal } from "@/lib/assistant/drafts";
import { assistant } from "@/lib/i18n/fr/assistant";
import { reviewTone } from "@/lib/ui/state-tones";

const fr = { assistant };

type Item = {
  toolCallId: string;
  proposal: DraftProposal & { draft: BatchDraft };
};

/**
 * Several drafts of one answer (the budgets and spends of a table), shown
 * one at a time (Sacha, 07/12/2026: « s'il y a des choses à valider, c'est
 * une par une »): what it would write, « Valider » saves it as its form
 * left unchanged would, « Modifier » opens the form. Once saved, the next
 * one not saved comes.
 */
export function DraftBatchCard({ items }: { items: Item[] }) {
  const t = fr.assistant.drafts;
  const { saved, review, markSaved } = useAssistant();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const [at, setAt] = useState(() =>
    Math.max(
      items.findIndex((i) => !saved[i.toolCallId]),
      0,
    ),
  );
  const allSaved = items.every((i) => saved[i.toolCallId]);

  const { toolCallId, proposal } = items[at];
  const link = saved[toolCallId];
  const error = errors[toolCallId];

  // Saved here or in its form (« Modifier »): on to the next one waiting
  // (state adjusted while rendering, not in an effect).
  const [seen, setSeen] = useState({ id: toolCallId, saved: Boolean(link) });
  if (seen.id !== toolCallId || seen.saved !== Boolean(link)) {
    setSeen({ id: toolCallId, saved: Boolean(link) });
    if (seen.id === toolCallId && link) {
      const next = items.findIndex((i, n) => n > at && !saved[i.toolCallId]);
      const first = items.findIndex((i) => !saved[i.toolCallId]);
      const to = next >= 0 ? next : first;
      if (to >= 0) setAt(to);
    }
  }

  function validate() {
    start(async () => {
      try {
        const outcome = await saveDraftAsProposed(proposal.draft);
        if (outcome.ok) {
          markSaved(toolCallId, outcome.link);
          toast.success(
            outcome.already
              ? `${t.alreadyThere} : ${proposal.title}`
              : outcome.skipped
                ? `${t.saved} : ${proposal.title}. ${t.skippedThere(outcome.skipped)}`
                : `${t.saved} : ${proposal.title}`,
          );
        } else setErrors((e) => ({ ...e, [toolCallId]: outcome.error }));
      } catch {
        setErrors((e) => ({ ...e, [toolCallId]: t.loadFailed }));
      }
    });
  }

  const shown = {
    ...proposal,
    warnings: [...batchWarnings(proposal, items), ...(error ? [error] : [])],
  };

  return (
    <section
      aria-label={t.batch.position(at + 1, items.length)}
      className="grid gap-3 rounded-xl border border-border bg-card p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-caption text-muted-foreground" aria-live="polite">
          {allSaved
            ? t.batch.allSaved(items.length)
            : t.batch.position(at + 1, items.length)}
        </p>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={t.batch.previous}
            disabled={at === 0}
            onClick={() => setAt(at - 1)}
          >
            <IconChevronLeft aria-hidden className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label={t.batch.next}
            disabled={at === items.length - 1}
            onClick={() => setAt(at + 1)}
          >
            <IconChevronRight aria-hidden className="size-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">{proposal.title}</p>
        <StatusBadge
          tone={reviewTone[link ? "confirmed" : "proposed"]}
          size="sm"
        >
          {link ? t.saved : t.badge}
        </StatusBadge>
      </div>

      <DraftBody proposal={shown} isFeedback={false} />

      {link ? (
        <Link
          href={link.href}
          className="w-fit text-sm font-medium underline underline-offset-4"
        >
          {t.open} : {link.label}
        </Link>
      ) : (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => review(toolCallId, proposal)}
          >
            {t.batch.edit}
          </Button>
          <Button size="sm" disabled={pending} onClick={validate}>
            {t.batch.validate}
          </Button>
        </div>
      )}
    </section>
  );
}
