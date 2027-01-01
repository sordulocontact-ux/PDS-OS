"use client";

import { IconXmark } from "nucleo-sharp-essential";

import { SettingsRow } from "@/components/settings/settings-row";
import { FieldError } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { IconAction } from "@/components/ui/icon-action";
import { ProposalPanel } from "@/components/ui/proposal-panel";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import {
  clearDesignIntention,
  reviewDesignIntention,
  saveDesignIntention,
} from "@/lib/design/actions/intentions";
import type { DesignTopic } from "@/lib/design/intentions";
import { designSteps } from "@/lib/i18n/fr/design-steps";

const fr = { designSteps };

const t = fr.designSteps.creativeBrief;
const saved = fr.designSteps.sheets.saved;

export type BriefTopic = {
  topic: DesignTopic;
  required: boolean;
  // The confirmed intention of the direction on this topic.
  value: string | null;
  // PO's proposals from the exchange, to keep or set aside.
  proposals: { id: string; value: string; quote: string | null }[];
};

export const topicFieldId = (topic: DesignTopic) => `creative-${topic}`;
export const topicProposalsId = (topic: DesignTopic) =>
  `creative-${topic}-proposals`;

/**
 * One topic of the Brief créatif as a row: its text zone in sight, saved when
 * left, then what PO read in the exchange with the words said, kept or set
 * aside one by one. « Garder » adds the proposal to what is already written
 * (the database keeps one answer per topic), still to correct in the zone.
 */
export function CreativeTopicRow({
  projectId,
  topic: x,
  tried,
  onSaving,
  onRemove,
}: {
  projectId: string;
  topic: BriefTopic;
  // A sending was refused: what lacks is in red.
  tried: boolean;
  // The text is on its way, or has arrived.
  onSaving: (saving: boolean) => void;
  // An optional topic, hidden again once emptied.
  onRemove: () => void;
}) {
  const review = useWriteSubmit(undefined, t.kept);
  const removal = useWriteSubmit(onRemove, saved);
  const id = topicFieldId(x.topic);
  const label = t.labels[x.topic];
  const undecided = tried && x.proposals.length > 0;
  const missing =
    tried && x.required && !x.value && !undecided ? t.errors[x.topic] : null;
  const save = async (text: string) => {
    if (!text) return clearDesignIntention(projectId, x.topic);
    onSaving(true);
    try {
      return await saveDesignIntention(projectId, null, x.topic, text, {
        choices: [],
        other: null,
      });
    } finally {
      onSaving(false);
    }
  };
  return (
    <SettingsRow
      label={label}
      htmlFor={id}
      required={x.required}
      error={missing}
      errorId={`${id}-error`}
      stack
      action={
        !x.required &&
        x.proposals.length === 0 && (
          <IconAction
            label={fr.designSteps.sheets.cards.remove(label)}
            icon={IconXmark}
            variant="ghost"
            size="icon-sm"
            busy={removal.pending}
            onClick={() =>
              x.value
                ? removal.run(() => clearDesignIntention(projectId, x.topic))
                : onRemove()
            }
          />
        )
      }
    >
      <div className="flex flex-col gap-3">
        <SavedTextArea
          id={id}
          label={label}
          value={x.value ?? ""}
          placeholder={t.placeholders[x.topic]}
          invalid={Boolean(missing)}
          describedBy={missing ? `${id}-error` : undefined}
          doneMessage={saved}
          onSave={save}
        />
        {x.proposals.length > 0 && (
          <div id={topicProposalsId(x.topic)} className="flex flex-col gap-2">
            {x.proposals.map((p) => (
              <ProposalPanel
                key={p.id}
                text={p.value}
                quote={p.quote}
                error={undecided}
              >
                <Button
                  size="sm"
                  variant="outline"
                  disabled={review.pending}
                  onClick={() =>
                    review.run(() =>
                      reviewDesignIntention(
                        p.id,
                        projectId,
                        true,
                        { kind: "direction" },
                        x.value ? `${x.value}\n${p.value}` : undefined,
                      ),
                    )
                  }
                >
                  {t.keep}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={review.pending}
                  onClick={() =>
                    review.run(
                      () => reviewDesignIntention(p.id, projectId, false),
                      t.discarded,
                    )
                  }
                >
                  {t.discard}
                </Button>
              </ProposalPanel>
            ))}
            <FieldError id={`${id}-proposals-error`}>
              {review.error ??
                (undecided
                  ? t.errors.undecided(x.proposals.length)
                  : undefined)}
            </FieldError>
          </div>
        )}
      </div>
    </SettingsRow>
  );
}
