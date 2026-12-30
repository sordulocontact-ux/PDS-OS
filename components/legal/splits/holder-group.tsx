"use client";

import {
  CreatorRow,
  holderRowClass,
} from "@/components/legal/splits/creator-row";
import { FromDealBadge } from "@/components/legal/splits/from-deal-badge";
import {
  holderCardClass,
  HolderNote,
  HolderWho,
} from "@/components/legal/splits/holder-who";
import { ShareField } from "@/components/legal/splits/share-field";
import type { SplitDraftState } from "@/components/legal/splits/use-split-draft";
import { StatusBadge } from "@/components/ui/status-badge";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import type {
  CreatorDraft,
  DraftErrors,
  PublisherDraft,
} from "@/lib/legal/splits/draft";
import type { SplitPersonOption } from "@/lib/legal/splits/party-actions";
import { computedPublisherShare } from "@/lib/legal/splits/publisher-share";
import { cn } from "@/lib/utils";

const fr = { legalSplits };

/** The line of a publisher: indented under whom it represents. */
export const publisherRowClass = cn(holderRowClass, "border-dashed @3xl:pl-12");

export function HolderGroup({
  creators,
  publishers,
  draft,
  errors,
  options,
  s,
  onNewPublisher,
}: {
  creators: CreatorDraft[];
  publishers: PublisherDraft[];
  draft: SplitDraftState["draft"];
  errors: DraftErrors | null;
  options: SplitPersonOption[] | null;
  s: SplitDraftState;
  onNewPublisher: (creatorKey: number) => void;
}) {
  const t = fr.legalSplits.editor;
  const names = new Map(draft.creators.map((c) => [c.key, c.name]));
  return (
    <div className={holderCardClass}>
      {creators.map((creator) => (
        <CreatorRow
          key={creator.key}
          creator={creator}
          publishers={options}
          errors={errors?.creators[creator.key] ?? null}
          s={s}
          onNewPublisher={() => onNewPublisher(creator.key)}
        />
      ))}
      {publishers.map((p) => (
        <div key={p.key} className={publisherRowClass}>
          <HolderWho
            organization
            name={p.name}
            className="@3xl:col-span-3"
            pill={
              p.house && (
                <StatusBadge tone="info" size="sm">
                  {t.you}
                </StatusBadge>
              )
            }
            sub={
              <>
                <HolderNote>
                  {t.represents(p.represents.map((k) => names.get(k) ?? ""))}
                </HolderNote>
                {draft.publishersFromDeal.includes(p.key) && <FromDealBadge />}
              </>
            }
          />
          <ShareField
            id={`share-${p.key}`}
            name={p.name}
            value={draft.publisherShares[p.key]}
            computed={computedPublisherShare(draft.creators, p.represents)}
            error={errors?.publishers[p.key]}
            onChange={(share) => s.setPublisherShare(p.key, share)}
          />
        </div>
      ))}
    </div>
  );
}
