"use client";

import { useState, useTransition } from "react";
import { toast } from "@/components/ui/toast";

import { FieldError, FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { usePublishResult } from "@/components/shell/module/result-banner";
import { useShowLinks } from "@/components/ui/one-time-links";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { mailtoHref } from "@/lib/utils/mailto";
import {
  newSplitLink,
  proposeSplit,
  proposeTitleSplit,
  type SplitLink,
} from "@/lib/legal/splits/actions";

const fr = { legalDocuments, legalSplits };

/** The confirmation links of a split, shown once above the page (they
 * survive its refresh). */
export function useShowSplitLinks() {
  const show = useShowLinks();
  const t = fr.legalSplits.links;
  // `done`: said when nothing is left to copy (everything e-mailed, or
  // sealed in the step, rule 19); without it, the links are always shown.
  return (title: string, all: SplitLink[], done?: string) => {
    // PDS OS e-mailed these itself: nothing to copy for them.
    const emailed = all.filter((l) => l.emailed === "sent");
    const links = all.filter((l) => l.emailed !== "sent");
    const failed = links.filter((l) => l.emailed === "failed");
    if (emailed.length > 0)
      toast.success(t.emailed.sent(emailed.map((l) => l.name)));
    if (failed.length > 0)
      toast.warning(t.emailed.failed(failed.map((l) => l.name)));
    if (done !== undefined && links.every((l) => l.sealed)) {
      if (emailed.length === 0) toast.success(done);
      return;
    }
    if (links.length === 0) return;
    show({
      title: t.title(title),
      description: t.body,
      links: links.map((l) => ({
        key: l.entryId,
        label: l.name,
        url: l.url,
        note: t.kept,
        email:
          l.email && l.url
            ? {
                href: mailtoHref(
                  l.email,
                  t.emailSubject(title),
                  t.emailBody(l.name, title, l.url),
                ),
                label: t.email,
              }
            : undefined,
      })),
      copyLabel: t.copy,
      copiedLabel: t.copied,
      closeLabel: t.close,
    });
  };
}

/** « Envoyer pour confirmation »: the draft (or the split of the title's
 * page, `masterId`) becomes the active version, a link per person, shown
 * once. Never disabled for a miss: not 100 % exactly, or a right holder
 * without an address, is said on trying, line by line (spec PDS of
 * 15/12/2026, § 5; docs/DESIGN.md « Manques à la validation »). */
export function ProposeSplitButton({
  projectId,
  target,
  title,
}: {
  projectId: string;
  target: { versionId: string } | { masterId: string };
  title: string;
}) {
  const t = fr.legalSplits.page;
  const [pending, startTransition] = useTransition();
  const showLinks = useShowSplitLinks();
  const publish = usePublishResult();
  const [misses, setMisses] = useState<{
    error: string;
    lines: string[];
  } | null>(null);
  // Sealed, the links stay in the step (rule 19): nothing to show once.
  const setLinks = (links: SplitLink[]) =>
    showLinks(title, links, `${fr.legalDocuments.split.proposed}.`);
  return (
    <>
      <Button
        disabled={pending}
        aria-busy={pending || undefined}
        onClick={() =>
          startTransition(async () => {
            const result =
              "versionId" in target
                ? await proposeSplit(projectId, target.versionId)
                : await proposeTitleSplit(projectId, target.masterId);
            if (!result.ok) {
              if (result.misses)
                return void setMisses({
                  error: result.error,
                  lines: result.misses,
                });
              return void toast.error(result.error);
            }
            setMisses(null);
            setLinks(result.data);
            // What follows, and the viewer's next step (the toasts above
            // already said what was e-mailed).
            publish(result, undefined, { toast: false });
          })
        }
      >
        {pending ? t.proposing : t.propose}
      </Button>
      {misses && (
        // Under the row of gestures, across it.
        <div className="order-last flex basis-full flex-col gap-1.5">
          <FormMessage kind="error">{misses.error}</FormMessage>
          <ul className="flex flex-col gap-1">
            {misses.lines.map((line, i) => (
              <li key={line}>
                <FieldError id={`split-send-miss-${i}`}>{line}</FieldError>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

/** « Nouveau lien » for one person (the previous one stops working). */
export function NewSplitLinkButton({
  projectId,
  entryId,
  name,
  title,
}: {
  projectId: string;
  entryId: string;
  name: string;
  title: string;
}) {
  const [pending, startTransition] = useTransition();
  const showLinks = useShowSplitLinks();
  const setLinks = (links: SplitLink[]) =>
    showLinks(title, links, `${fr.legalDocuments.split.renewed}.`);
  return (
    <Button
      variant="outline"
      size="xs"
      disabled={pending}
      className="relative z-10"
      onClick={() =>
        startTransition(async () => {
          const result = await newSplitLink(projectId, entryId);
          if (result.ok) setLinks([{ entryId, name, ...result.data }]);
          else toast.error(result.error);
        })
      }
    >
      {fr.legalSplits.page.newLink}
    </Button>
  );
}
