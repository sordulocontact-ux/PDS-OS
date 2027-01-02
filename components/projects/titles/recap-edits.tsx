"use client";

import {
  isReleaseValue,
  type ReleaseValue,
} from "@/components/projects/titles/recap-edits-words";
import { NegotiationCallDialog } from "@/components/deals/negotiation-call-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  negotiationCallData,
  type SharedNegotiationCall,
} from "@/lib/deals/negotiation-call-rules";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import type { RecapAccord } from "@/lib/projects/recap-rules";

// What the artist's side sheet edits of the title (retours d'Ibé du
// 18/11/2026, lot 2: « contact, sortie oui / non, notes »; nothing is edited
// in the table since 27/11/2026): its release, and « Caler le call » (Sacha's
// dialog, also in the row's « ⋯ »). The contact: contact-fields.tsx; the
// status and the note, in their block of the sheet.

const fr = { projectTitles };

// ----------------------------------------------------------------- Release

/** « Sortie » of a title: Oui / Non / Pas décidé, saved at the choice
 * (setTitleRelease, in the side sheet's « Titre »); read only, its word. A 32 px menu, the
 * height of a row's menu (docs/DESIGN.md « Hauteur d'un champ »): three
 * segments did not fit beside their label in the title's column. */
export function ReleaseChoice({
  label,
  value,
  canEdit,
  pending,
  onPick,
}: {
  label: string;
  value: ReleaseValue;
  canEdit: boolean;
  pending: boolean;
  onPick: (value: ReleaseValue) => void;
}) {
  const t = fr.projectTitles.recap.release;
  if (!canEdit)
    return (
      <span className="text-[color:var(--text-secondary)]">{t[value]}</span>
    );
  const items: Record<ReleaseValue, string> = {
    yes: t.yes,
    no: t.no,
    undecided: t.undecided,
  };
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(next) => {
        if (isReleaseValue(next) && next !== value && !pending) onPick(next);
      }}
    >
      <SelectTrigger aria-label={t.label(label)} className="max-w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(items).map(([option, optionLabel]) => (
          <SelectItem key={option} value={option}>
            {optionLabel}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ------------------------------------------------------------ Caler le call

/** « Caler le call » of a row (Ibé 18/11, 1:00:28): the artist agreed and
 * no call is planned. Opened from the row's « ⋯ » or its side sheet (Maël
 * 25/11/2026: no button in the table). The shared data (negotiators'
 * slots, contacts) is given once to the board, the row's target computed
 * here. */
export function PlanCallDialog({
  shared,
  accord,
  open,
  onOpenChange,
}: {
  shared: SharedNegotiationCall | null;
  accord: RecapAccord;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!shared || !accord.call || !accord.showPlanCall) return null;
  const data = negotiationCallData(shared, accord.call);
  if (!data) return null;
  return (
    <NegotiationCallDialog
      data={data}
      open={open}
      onOpenChange={onOpenChange}
    />
  );
}

/** Whether a row may « Caler le call » (its « ⋯ » and its side sheet offer
 * it). */
export const plansCall = (
  shared: SharedNegotiationCall | null,
  accord: RecapAccord,
) =>
  Boolean(
    shared &&
    accord.call &&
    accord.showPlanCall &&
    negotiationCallData(shared, accord.call),
  );
