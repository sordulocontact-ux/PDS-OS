"use client";

import { IconMinus, IconUsers2 } from "nucleo-sharp-essential";

import { FieldError } from "@/components/auth/form-message";
import { FilterChip } from "@/components/ui/filter-chip";
import { FromDealBadge } from "@/components/legal/splits/from-deal-badge";
import { HolderNote, HolderWho } from "@/components/legal/splits/holder-who";
import { LinkHolderButton } from "@/components/legal/splits/link-holder-button";
import { ShareField } from "@/components/legal/splits/share-field";
import type { SplitDraftState } from "@/components/legal/splits/use-split-draft";
import { OptionSelect } from "@/components/projects/option-select";
import { RowActions } from "@/components/ui/row-actions";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import { HOUSE_KEY, type CreatorDraft } from "@/lib/legal/splits/draft";
import { chipsOf, publisherChoiceOf } from "@/lib/legal/splits/holders";
import type { SplitPersonOption } from "@/lib/legal/splits/party-actions";

const fr = { legalSplits };

/** A line of the list: who, what they made, their publisher, their part,
 * « ⋯ ». Stacked in a narrow column, side by side from 48 rem. */
export const holderRowClass =
  "grid min-w-0 gap-3 px-4 py-3 @3xl:grid-cols-[minmax(10rem,1fr)_auto_minmax(11rem,15rem)_7rem_2.5rem] @3xl:items-start";

type Errors = {
  person?: string;
  role?: string;
  mode?: string;
  publisher?: string;
  share?: string;
};

/**
 * One creator of the split (proto « Proposé v3 », Sacha 17/12/2026):
 * « Paroles » / « Musique » chips (several; « Adaptation » or
 * « Arrangement » when that is their role), « Éditeur » (PDS Éditions, a
 * publisher of the Réseau — a new one added from the menu itself —, or
 * « Sans éditeur », never chosen for the user), their part, and « ⋯ »:
 * the coedition by PDS Éditions, « Retirer de la répartition ».
 */
export function CreatorRow({
  creator,
  publishers,
  errors,
  s,
  onNewPublisher,
}: {
  creator: CreatorDraft;
  // The publishers of the Réseau (null while read).
  publishers: SplitPersonOption[] | null;
  errors: Errors | null;
  s: SplitDraftState;
  onNewPublisher: () => void;
}) {
  const t = fr.legalSplits.editor;
  const name = creator.name || t.thisCreator;
  const chips = chipsOf(creator.role);
  const choice = publisherChoiceOf(creator);
  const items: Record<string, string> = { [HOUSE_KEY]: t.house };
  for (const p of publishers ?? []) items[p.id] = p.label;
  if (creator.publisher)
    items[`contact:${creator.publisher.contactId}`] ??= creator.publisher.name;
  items.none = t.noPublisher;
  const coedits = creator.mode === "other" && creator.publisher !== null;
  // Not in the Réseau: their link cannot be sent (spec PDS, § 5).
  const nameOnly = !creator.contactId;
  const chip = (side: "lyrics" | "music", label: string) => (
    <FilterChip
      pressed={chips[side]}
      className="min-h-10 rounded-[var(--radius-md)]"
      onClick={() => s.toggleRole(creator.key, side)}
    >
      {label}
    </FilterChip>
  );
  return (
    <div className={holderRowClass} data-missing={errors ? "" : undefined}>
      <HolderWho
        name={name}
        sub={
          (creator.fromDeal || nameOnly) && (
            <>
              {creator.fromDeal && <FromDealBadge />}
              {nameOnly && (
                <>
                  <HolderNote>{t.nameOnly}</HolderNote>
                  {creator.name && (
                    <span className="pt-1">
                      <LinkHolderButton s={s} name={creator.name} />
                    </span>
                  )}
                </>
              )}
            </>
          )
        }
      />
      <div className="flex min-w-0 flex-col gap-1">
        <div
          role="group"
          aria-label={t.made(name)}
          data-invalid={errors?.role ? "true" : undefined}
          aria-describedby={
            errors?.role ? `made-${creator.key}-error` : undefined
          }
          tabIndex={errors?.role ? -1 : undefined}
          className="flex flex-wrap gap-2"
        >
          {chip(
            "lyrics",
            fr.legalSplits.roles[
              creator.role === "adapter" ? "adapter" : "author"
            ],
          )}
          {chip(
            "music",
            fr.legalSplits.roles[
              creator.role === "arranger" ? "arranger" : "composer"
            ],
          )}
        </div>
        <FieldError id={`made-${creator.key}-error`}>{errors?.role}</FieldError>
      </div>
      <OptionSelect
        // A publisher added to the Réseau shows at once.
        key={`${choice}-${publishers?.length ?? 0}`}
        name={`publisher-${creator.key}`}
        label={t.modeLabel(creator.name)}
        hideLabel
        required
        placeholder={t.modePlaceholder}
        items={items}
        defaultValue={choice}
        // No « Proposé : … » under it (Sacha, 17/12/2026): what is known
        // is just there, chosen.
        error={errors?.mode ?? errors?.publisher}
        action={{ label: t.newPublisher, onSelect: onNewPublisher }}
        onValueChange={(value) =>
          s.setPublisher(
            creator.key,
            value,
            value.startsWith("contact:")
              ? { contactId: value.slice(8), name: items[value] ?? "" }
              : undefined,
          )
        }
      />
      <ShareField
        id={`share-${creator.key}`}
        name={name}
        value={creator.share}
        error={errors?.share}
        onChange={(share) => s.setCreator(creator.key, { share })}
      />
      <div className="flex h-10 items-center justify-end">
        <RowActions
          label={t.actions(name)}
          actions={[
            ...(coedits
              ? [
                  {
                    key: "coedition",
                    label: creator.coedition ? t.coeditionOff : t.coeditionOn,
                    icon: IconUsers2,
                    onSelect: () =>
                      s.setCreator(creator.key, {
                        coedition: !creator.coedition,
                      }),
                  },
                ]
              : []),
            {
              key: "remove",
              label: t.removeHolder,
              icon: IconMinus,
              onSelect: () => s.remove(creator.key),
            },
          ]}
        />
      </div>
    </div>
  );
}
