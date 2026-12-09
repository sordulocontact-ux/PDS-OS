"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState, type ReactNode } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { submitDirectionStep } from "@/lib/design/actions/direction-step";
import type { DesignTopic } from "@/lib/design/intentions";
import { designSteps } from "@/lib/i18n/fr/design-steps";

import { TOPIC_ICONS } from "./creative-icons";
import { CreativeTopicCard, type BriefTopic } from "./creative-topic-card";

const fr = { designSteps };

const t = fr.designSteps.creativeBrief;

/**
 * The Brief créatif in cards for whoever writes it (proto « Direction
 * créative › Brief créatif », audit du parcours Marketing, lot 5):
 * Intention and Ton, then the references (`refs`, the moodboard drawn by
 * the server), Palette and Ce qu'on évite behind « + Ajouter » while empty;
 * « Envoyer à Claire Morel » submits it as one document to the direction
 * (submit_design_direction). Tried with a lack: each in red in its place,
 * « 2 manques : ils sont en rouge. », never a disabled button. For whoever
 * reads, the same cards, nothing to add.
 */
export function CreativeBriefForm({
  projectId,
  topics,
  refs,
  refsCount,
  editable,
  sendLabel,
}: {
  projectId: string;
  topics: BriefTopic[];
  refs: ReactNode;
  refsCount: number;
  editable: boolean;
  sendLabel: string | null;
}) {
  const [tried, setTried] = useState(false);
  const [adding, setAdding] = useState<DesignTopic | null>(null);
  const send = useWriteSubmit(undefined, "");
  const missing = [
    ...topics.filter((x) => x.required && !x.value).map((x) => x.topic),
    ...(refsCount === 0 ? (["refs"] as const) : []),
  ];
  const pending = topics.reduce((n, x) => n + x.proposals.length, 0);
  const shown = (x: BriefTopic) =>
    x.required || x.value || x.proposals.length > 0 || adding === x.topic;
  const addable = editable
    ? topics.filter((x) => !shown(x))
    : [];
  const card = (x: BriefTopic) => (
    <CreativeTopicCard
      key={x.topic}
      projectId={projectId}
      topic={x}
      editable={editable}
      error={tried && x.required && !x.value ? t.errors[x.topic] : null}
      startOpen={adding === x.topic}
      onClose={() => setAdding(null)}
    />
  );
  const submit = () => {
    setTried(true);
    if (missing.length > 0 || pending > 0) {
      const first = missing[0];
      document
        .getElementById(first ? `creative-missing-${first}` : "creative-story")
        ?.focus();
      return;
    }
    send.run(() =>
      submitDirectionStep({ projectId, sections: [], written: {} }),
    );
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="@container">
        <div className="grid grid-cols-1 gap-3 @3xl:grid-cols-2">
          {topics.filter((x) => x.required).map(card)}
          <div
            id="creative-missing-refs"
            tabIndex={-1}
            className="@3xl:col-span-2"
          >
            {refs}
            {tried && refsCount === 0 && (
              <p className="pt-1 text-body-sm font-semibold text-error">
                {t.errors.refs}
              </p>
            )}
          </div>
          {topics.filter((x) => !x.required && shown(x)).map(card)}
        </div>
      </div>
      {addable.length > 0 && (
        <div className="pt-1">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="outline" size="sm" className="border-dashed" />
              }
            >
              <IconPlus aria-hidden className="size-3.5" />
              {fr.designSteps.sheets.cards.add}
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {addable.map((x) => {
                const Icon = TOPIC_ICONS[x.topic];
                return (
                  <DropdownMenuItem key={x.topic} onClick={() => setAdding(x.topic)}>
                    <Icon aria-hidden />
                    {t.labels[x.topic]}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
      {sendLabel && (
        <div className="flex flex-col items-start gap-3 pt-2">
          {tried && missing.length > 0 && (
            <FormMessage kind="error">
              {fr.designSteps.sheets.cards.missingCount(missing.length)}
            </FormMessage>
          )}
          {tried && missing.length === 0 && pending > 0 && (
            <FormMessage kind="error">{t.errors.proposals}</FormMessage>
          )}
          {send.error && <FormMessage kind="error">{send.error}</FormMessage>}
          <Button
            aria-busy={send.pending || undefined}
            onClick={() => !send.pending && submit()}
          >
            {sendLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
