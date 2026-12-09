"use client";

import dynamic from "next/dynamic";
import Link from "next/link";

import { FormMessage } from "@/components/auth/form-message";
import { DealStageBadge } from "@/components/deals/deal-stage-badge";
import { EMPTY_CELL } from "@/components/ui/data-table";
import { LoadedFormButton } from "@/components/ui/loaded-form-button";
import { routes } from "@/lib/auth/redirects";
import { loadNewDealOptionsForReader } from "@/lib/deals/new-deal-options-actions";
import { deals } from "@/lib/i18n/fr/deals";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import type { ListContactDeal } from "@/lib/network/list-follow-types";

const fr = { deals, dialogs, networkLists };

// The form is loaded when the window first opens.
const NewDealForm = dynamic(() =>
  import("@/components/deals/new-deal-form").then((m) => m.NewDealForm),
);

/**
 * « Deal » of a list's row (Ibé, 30/11/2026): the stage of the deal she is
 * in, which opens it; else, once she has replied and is an artist of the
 * Catalogue, « Créer un deal » opening the real form with her already
 * chosen (`createFor` = her artist id); else « — ».
 */
export function FollowDealCell({
  deal,
  createFor,
}: {
  deal: ListContactDeal | null;
  createFor: string | null;
}) {
  const t = fr.networkLists.people;
  if (deal)
    return (
      // Above the row's stretched link (DataTableLink).
      <Link href={routes.deal(deal.id)} className="relative z-10 rounded-pill">
        <DealStageBadge deal={deal} />
      </Link>
    );
  if (!createFor) return EMPTY_CELL;
  return (
    <LoadedFormButton
      label={t.createDeal}
      variant="outline"
      size="xs"
      className="relative z-10"
      dialogSize="medium"
      title={fr.deals.create.title}
      closeLabel={fr.dialogs.close}
      load={loadNewDealOptionsForReader}
    >
      {(options, close) =>
        options ? (
          <NewDealForm options={options} artistId={createFor} onDone={close} />
        ) : (
          <FormMessage kind="info">{fr.deals.create.noRight}</FormMessage>
        )
      }
    </LoadedFormButton>
  );
}
