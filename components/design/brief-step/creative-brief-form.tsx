"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useEffect, useRef, useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { goToField } from "@/components/shell/journey/go-to-field";
import { Button } from "@/components/ui/button";
import { Rows } from "@/components/ui/rows";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { submitDirectionStep } from "@/lib/design/actions/direction-step";
import type { DesignTopic } from "@/lib/design/intentions";
import { designSteps } from "@/lib/i18n/fr/design-steps";

import {
  CreativeReferences,
  REFERENCES_FIELD,
  type BriefReference,
} from "./creative-references";
import {
  CreativeTopicRow,
  topicFieldId,
  topicProposalsId,
  type BriefTopic,
} from "./creative-topic-row";

const fr = { designSteps };

const t = fr.designSteps.creativeBrief;

/**
 * The Brief créatif to write, every control in sight (Sacha, 01/01/2027,
 * proto « Écrire le brief créatif », as the Fiche of a content): Intention
 * and Ton with what the exchange proposes, the references, then Palette and
 * Ce qu'on évite behind their own « + » until they hold something. Each is
 * saved as it is filled; « Envoyer à Claire Morel » submits it as one
 * document (submit_design_direction). Tried with a lack or a proposal still
 * to decide: each in red in its place, counted, the focus on the first.
 */
export function CreativeBriefForm({
  projectId,
  organizationId,
  topics,
  references,
  sendLabel,
}: {
  projectId: string;
  organizationId: string;
  topics: BriefTopic[];
  references: BriefReference[];
  sendLabel: string;
}) {
  const [tried, setTried] = useState(false);
  const [added, setAdded] = useState<DesignTopic[]>([]);
  // Left by the click on « Envoyer »: on its way, not missing.
  const saving = useRef(new Set<DesignTopic>());
  const send = useWriteSubmit(undefined, "");
  const last = added.at(-1);
  useEffect(() => {
    if (last) goToField(topicFieldId(last));
  }, [last]);

  const required = topics.filter((x) => x.required);
  const optional = topics.filter((x) => !x.required);
  const shown = (x: BriefTopic) =>
    Boolean(x.value) || x.proposals.length > 0 || added.includes(x.topic);
  // What holds the sending, in the order of the page.
  const lacks = (x: BriefTopic) =>
    x.proposals.length > 0
      ? [{ key: x.topic, field: topicProposalsId(x.topic) }]
      : x.required && !x.value
        ? [{ key: x.topic, field: topicFieldId(x.topic) }]
        : [];
  const missing: { key: DesignTopic | "refs"; field: string }[] = [
    ...required.flatMap(lacks),
    ...(references.length === 0
      ? [{ key: "refs" as const, field: REFERENCES_FIELD }]
      : []),
    ...optional.flatMap(lacks),
  ];
  const submit = () => {
    const first = missing.find(
      (m) => m.key === "refs" || !saving.current.has(m.key),
    );
    if (first) {
      setTried(true);
      // A proposal to decide: onto its first gesture, « Garder ».
      const decide = document
        .getElementById(first.field)
        ?.querySelector<HTMLElement>("button");
      if (first.field !== REFERENCES_FIELD && decide) {
        decide.scrollIntoView({ block: "center" });
        return decide.focus({ preventScroll: true });
      }
      return goToField(first.field);
    }
    send.run(() =>
      submitDirectionStep({ projectId, sections: [], written: {} }),
    );
  };
  const row = (x: BriefTopic) => (
    <CreativeTopicRow
      key={x.topic}
      projectId={projectId}
      topic={x}
      tried={tried}
      onSaving={(on) =>
        on ? saving.current.add(x.topic) : saving.current.delete(x.topic)
      }
      onRemove={() => setAdded((list) => list.filter((k) => k !== x.topic))}
    />
  );
  const waiting = optional.filter((x) => !shown(x));
  return (
    <div className="flex flex-col gap-4">
      <Rows>
        {required.map(row)}
        <CreativeReferences
          projectId={projectId}
          organizationId={organizationId}
          references={references}
          error={tried && references.length === 0 ? t.errors.refs : null}
        />
        {optional.filter(shown).map(row)}
      </Rows>
      {waiting.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {waiting.map((x) => (
            <Button
              key={x.topic}
              variant="outline"
              size="sm"
              className="border-dashed"
              onClick={() => setAdded((list) => [...list, x.topic])}
            >
              <IconPlus aria-hidden className="size-3.5" />
              {t.labels[x.topic]}
            </Button>
          ))}
        </div>
      )}
      <div className="flex flex-col items-start gap-3 pt-2">
        {tried && missing.length > 0 && (
          <FormMessage kind="error">
            {fr.designSteps.sheets.cards.missingCount(missing.length)}
          </FormMessage>
        )}
        {send.error && <FormMessage kind="error">{send.error}</FormMessage>}
        <Button
          aria-busy={send.pending || undefined}
          onClick={() => !send.pending && submit()}
        >
          {sendLabel}
        </Button>
      </div>
    </div>
  );
}
