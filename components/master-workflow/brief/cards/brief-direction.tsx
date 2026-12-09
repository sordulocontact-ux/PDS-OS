"use client";

import {
  IconBookmark,
  IconClipboardSlash,
  IconTarget,
} from "nucleo-sharp-essential";
import { useState } from "react";

import { ApplyAnswerButton } from "@/components/master-workflow/apply-answer-button";
import { Button } from "@/components/ui/button";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";
import type { MasterBrief } from "@/lib/master-workflow/brief-types";
import { cn } from "@/lib/utils";

import { BRIEF_FIELDS } from "../brief-fields";
import { useBriefTried } from "../brief-tried";
import { BriefFactCard } from "./brief-fact-card";

const fr = { masterBrief };

const t = fr.masterBrief;

export type DirectionAsk = {
  questionId: string;
  // Who gives it (the creative direction asked).
  person: string;
  answered: { text: string; at: string } | null;
  applied: boolean;
};

export type DirectionField = "direction" | "references" | "constraints";
type Field = DirectionField;
const ICONS = {
  direction: IconTarget,
  references: IconBookmark,
  constraints: IconClipboardSlash,
};

/**
 * « Direction artistique » of the Brief du master (audit du 04/12/2026,
 * M-G1, M-G2, M-G5): asked to the creative direction, the card says once
 * « Nadia Benali la donne », the owner may write it in her place; once
 * written (by her, in the cards, or by the owner), Direction, Références
 * and Contraintes are cards, the last two only when filled (else behind
 * « + Ajouter »). An answer of the former way, not yet in the Brief, shows
 * on the card with « Ajouter au Brief ». Red after a refused save when all
 * three are empty.
 */
export function BriefDirection({
  projectId,
  brief,
  canEdit,
  ask,
  extra,
  onExtra,
}: {
  projectId: string;
  brief: MasterBrief;
  canEdit: boolean;
  ask: DirectionAsk | null;
  // The optional cards opened from « + Ajouter ».
  extra: Field | null;
  onExtra: (field: Field | null) => void;
}) {
  const [tried] = useBriefTried();
  const [writing, setWriting] = useState(false);
  const empty = !brief.direction && !brief.references && !brief.constraints;
  const error = tried && empty ? t.required.direction : null;
  const byCreative =
    ask?.answered && ask.applied
      ? t.cards.writtenBy(ask.person, ask.answered.at)
      : null;
  if (empty && ask && !ask.answered && !writing)
    return (
      <div
        id={BRIEF_FIELDS.direction}
        className={cn(
          "flex flex-col gap-2 rounded-xl border bg-card p-4",
          error ? "border-error" : "border-[color:var(--border-hairline)]",
        )}
      >
        <span className="flex items-center gap-1.5 text-caption text-[color:var(--text-secondary)]">
          <IconTarget aria-hidden className="size-4" />
          {t.sections.direction}
        </span>
        <span className="text-body-md font-semibold text-[color:var(--selection)]">
          {t.cards.givesIt(ask.person)}
        </span>
        {error && (
          <span className="text-body-sm font-semibold text-error">
            {t.cards.notGiven(ask.person)}
          </span>
        )}
        {canEdit && (
          <Button
            size="sm"
            variant="outline"
            className="self-start"
            onClick={() => setWriting(true)}
          >
            {t.cards.writeInstead}
          </Button>
        )}
      </div>
    );
  if (empty && ask?.answered && !ask.applied)
    return (
      <div
        id={BRIEF_FIELDS.direction}
        className="flex flex-col gap-2 rounded-xl border border-[color:var(--border-hairline)] bg-card p-4"
      >
        <span className="flex items-center gap-1.5 text-caption text-[color:var(--text-secondary)]">
          <IconTarget aria-hidden className="size-4" />
          {t.sections.direction}
        </span>
        <p className="text-body-md whitespace-pre-line">{ask.answered.text}</p>
        <span className="text-caption text-[color:var(--text-secondary)]">
          {t.cards.answerOf(ask.person)}
        </span>
        {canEdit && (
          <ApplyAnswerButton
            projectId={projectId}
            questionId={ask.questionId}
          />
        )}
      </div>
    );
  const card = (field: Field, required = false) => (
    <BriefFactCard
      key={field}
      id={field === "direction" ? BRIEF_FIELDS.direction : undefined}
      label={`${t.fields[field]}${required && canEdit ? " *" : ""}`}
      icon={ICONS[field]}
      value={brief[field]}
      slot={t.cards.write[field]}
      info={byCreative}
      wide={(brief[field]?.length ?? 0) > 90}
      error={field === "direction" ? error : null}
      open={
        (field === "direction" && writing) || extra === field ? true : undefined
      }
      onOpen={
        (field === "direction" && writing) || extra === field
          ? (open) => {
              if (open) return;
              setWriting(false);
              onExtra(null);
            }
          : undefined
      }
      edit={
        canEdit
          ? {
              kind: "text",
              value: brief[field] ?? "",
              onSave: (value) =>
                saveBriefFact(projectId, { [field]: value || null }),
            }
          : null
      }
    />
  );
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
        {card("direction", true)}
        {(brief.references || extra === "references") && card("references")}
        {(brief.constraints || extra === "constraints") && card("constraints")}
      </div>
    </div>
  );
}
