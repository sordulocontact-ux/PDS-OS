"use client";

import {
  IconBookmark,
  IconChatBubbleForward,
  IconClipboardSlash,
  IconPlus,
} from "nucleo-sharp-essential";
import { useState } from "react";

import { StepSection } from "@/components/shell/journey/step-section";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";

import { BRIEF_ANCHORS } from "@/lib/master-workflow/brief-decisions";

import type { BriefFactsProps } from "../brief-people";
import { BriefDelivery } from "./brief-delivery";
import { BriefDirection, type DirectionAsk } from "./brief-direction";
import { BriefFactCard } from "./brief-fact-card";

const fr = { masterBrief };

const t = fr.masterBrief;

type Extra = "references" | "constraints" | "message";
// What the direction section may open: never the message.
const asDirection = (e: Extra | null) => (e === "message" ? null : e);

/**
 * The Direction artistique and Livraison sections of the Brief du master,
 * and « + Ajouter » for what is optional and empty (Références,
 * Contraintes, Message pour les ingénieurs: PRINCIPES 3, « ce qui est vide
 * et facultatif ne s'affiche pas »), which opens that card ready to write.
 * A collective's titles with their own direction come under the common
 * one (`titles`).
 */
export function BriefCards({
  facts,
  ask,
  distributionFormats,
  titles,
}: {
  facts: BriefFactsProps;
  ask: DirectionAsk | null;
  distributionFormats: string | null;
  titles?: React.ReactNode;
}) {
  const { brief, canEdit, projectId } = facts;
  const [extra, setExtra] = useState<Extra | null>(null);
  const waiting: Array<{ key: Extra; icon: typeof IconBookmark }> = [];
  const directionShown = !(
    !brief.direction &&
    !brief.references &&
    !brief.constraints &&
    ask &&
    (!ask.answered || !ask.applied)
  );
  if (directionShown && !brief.references && extra !== "references")
    waiting.push({ key: "references", icon: IconBookmark });
  if (directionShown && !brief.constraints && extra !== "constraints")
    waiting.push({ key: "constraints", icon: IconClipboardSlash });
  if (!brief.message && extra !== "message")
    waiting.push({ key: "message", icon: IconChatBubbleForward });
  return (
    <>
      <StepSection
        id={BRIEF_ANCHORS.direction}
        className="scroll-mt-24"
        title={titles ? t.titles.commonDirection : t.sections.direction}
      >
        <BriefDirection
          projectId={projectId}
          brief={brief}
          canEdit={canEdit}
          ask={ask}
          extra={asDirection(extra)}
          onExtra={(field) => setExtra(field === "direction" ? null : field)}
        />
      </StepSection>
      {titles}
      <StepSection title={t.cards.delivery}>
        <BriefDelivery {...facts} distributionFormats={distributionFormats} />
        {(brief.message || extra === "message") && (
          <BriefFactCard
            label={t.fields.message}
            icon={IconChatBubbleForward}
            value={brief.message}
            slot={t.cards.write.message}
            wide
            open={extra === "message" ? true : undefined}
            onOpen={
              extra === "message"
                ? (open) => !open && setExtra(null)
                : undefined
            }
            edit={
              canEdit
                ? {
                    kind: "text",
                    value: brief.message ?? "",
                    onSave: (value) =>
                      saveBriefFact(projectId, { message: value || null }),
                  }
                : null
            }
          />
        )}
        {canEdit && waiting.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  size="sm"
                  variant="outline"
                  className="self-start border-dashed"
                  aria-label={t.cards.addMenu}
                />
              }
            >
              <IconPlus aria-hidden data-icon="inline-start" />
              {t.cards.add}
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {waiting.map(({ key, icon: Icon }) => (
                <DropdownMenuItem key={key} onClick={() => setExtra(key)}>
                  <Icon aria-hidden />
                  {t.fields[key]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </StepSection>
    </>
  );
}
