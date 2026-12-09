"use client";

import {
  IconArrowDottedRotateAnticlockwise,
  IconFile,
  IconLayers,
  IconMoneyBillCoin,
} from "nucleo-sharp-essential";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { FilterChip } from "@/components/ui/filter-chip";
import { toast } from "@/components/ui/toast";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { masterWorkflow } from "@/lib/i18n/fr/master-workflow";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";
import { BRIEF_DELIVERABLES } from "@/lib/master-workflow/brief-types";
import { parseEurosToCents } from "@/lib/projects/schemas";
import { amountInput, formatAmount } from "@/lib/utils/money";

import { engineerOf, type BriefFactsProps } from "../brief-people";
import { BriefFactCard } from "./brief-fact-card";

const fr = { masterBrief, masterWorkflow };

const t = fr.masterBrief;
const labels = fr.masterWorkflow.brief.deliverables;
// The workflow's own results: always delivered.
const FIXED: readonly string[] = ["mix_final", "master_final"];

/**
 * « Livraison » of the Brief du master as cards (audit du 04/12/2026,
 * M-G1): the deliverables (Mix final and Master final fixed, the others
 * chosen in the opened card), the formats (the Distribution's by default,
 * said behind ⓘ), the correction rounds included, and the internal rates
 * (the owner and the direction only, `canSeeBudget`) with the engineer's
 * usual one proposed. Each change is saved at once.
 */
export function BriefDelivery(
  props: BriefFactsProps & { distributionFormats: string | null },
) {
  const { brief, canEdit, projectId } = props;
  const save = (patch: Parameters<typeof saveBriefFact>[1]) =>
    saveBriefFact(projectId, patch);
  const usual = props.usualRevisions;
  const formats = brief.formats ?? props.distributionFormats;
  const mix = engineerOf(props, brief.mixContactId, brief.mixPersonId);
  const masteringId = brief.masteringSameEngineer
    ? brief.mixContactId
    : brief.masteringContactId;
  const mastering = engineerOf(
    props,
    masteringId,
    brief.masteringSameEngineer ? brief.mixPersonId : brief.masteringPersonId,
  );
  // What PDS usually pays this engineer (Réseau, ticket § 4).
  const usualRate = {
    mixRateCents: brief.mixContactId
      ? (props.usualRates[brief.mixContactId]?.mix ?? null)
      : null,
    masteringRateCents: masteringId
      ? (props.usualRates[masteringId]?.mastering ?? null)
      : null,
  };
  const who = { mixRateCents: mix, masteringRateCents: mastering };
  const rate = (field: "mixRateCents" | "masteringRateCents") => {
    const cents = brief[field];
    const proposed = usualRate[field];
    return {
      value: cents === null ? null : formatAmount(cents),
      info:
        cents !== null && cents === proposed
          ? t.sources.usualRate(who[field]?.name ?? "")
          : cents !== null
            ? t.sources.estimated
            : null,
      edit: canEdit
        ? {
            kind: "number" as const,
            value:
              cents !== null
                ? amountInput(cents)
                : proposed !== null
                  ? amountInput(proposed)
                  : "",
            onSave: async (value: string) => {
              const parsed = parseEurosToCents(value);
              if (parsed === undefined)
                return { ok: false as const, error: t.errors.amount };
              return save({ [field]: parsed });
            },
          }
        : null,
    };
  };
  const chosen = BRIEF_DELIVERABLES.filter((d) =>
    brief.deliverables.includes(d),
  );
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-3">
        <BriefFactCard
          label={t.fields.deliverables}
          icon={IconLayers}
          value={chosen.map((d) => labels[d]).join(" · ")}
          info={t.sources.fixed}
        >
          {canEdit
            ? (close) => (
                <DeliverablesEditor
                  projectId={projectId}
                  chosen={brief.deliverables}
                  onDone={close}
                />
              )
            : undefined}
        </BriefFactCard>
        <BriefFactCard
          label={t.fields.formats}
          icon={IconFile}
          value={formats}
          slot={t.cards.writeFormats}
          info={
            !brief.formats && props.distributionFormats
              ? t.sources.formatsDistribution
              : null
          }
          edit={
            canEdit
              ? {
                  kind: "line",
                  value: formats ?? "",
                  onSave: (value) => save({ formats: value || null }),
                }
              : null
          }
        />
        <BriefFactCard
          label={t.cards.revisions}
          icon={IconArrowDottedRotateAnticlockwise}
          value={brief.revisions === null ? null : t.revisions(brief.revisions)}
          slot={t.cards.writeRevisions}
          info={
            brief.revisions !== null && usual && brief.revisions === usual.value
              ? t.sources.usualRevisions(usual.project)
              : t.fields.revisionsHint
          }
          edit={
            canEdit
              ? {
                  kind: "number",
                  value:
                    brief.revisions !== null
                      ? String(brief.revisions)
                      : usual
                        ? String(usual.value)
                        : "",
                  onSave: async (value) => {
                    const n = value === "" ? null : Number(value);
                    if (
                      n !== null &&
                      !(Number.isInteger(n) && n >= 0 && n <= 20)
                    )
                      return { ok: false, error: t.errors.revisions };
                    return save({ revisions: n });
                  },
                }
              : null
          }
        />
        {props.canSeeBudget && (
          <>
            <BriefFactCard
              label={t.cards.mixRate}
              icon={IconMoneyBillCoin}
              slot={t.cards.writeRate}
              {...rate("mixRateCents")}
            />
            <BriefFactCard
              label={t.cards.masteringRate}
              icon={IconMoneyBillCoin}
              slot={t.cards.writeRate}
              {...rate("masteringRateCents")}
            />
          </>
        )}
      </div>
    </div>
  );
}

/** The deliverables' chips in the opened card, each saved at once. */
function DeliverablesEditor({
  projectId,
  chosen,
  onDone,
}: {
  projectId: string;
  chosen: readonly string[];
  onDone: () => void;
}) {
  const [pending, start] = useTransition();
  const toggle = (key: string) =>
    start(async () => {
      const next = chosen.includes(key)
        ? chosen.filter((d) => d !== key)
        : [...chosen, key];
      const result = await saveBriefFact(projectId, { deliverables: next });
      if (!result.ok) toast.error(result.error);
    });
  return (
    <div className="flex flex-col gap-3">
      <span className="text-caption text-[color:var(--text-secondary)]">
        {t.fields.deliverables}
      </span>
      <div
        role="group"
        aria-label={t.fields.deliverables}
        className="flex flex-wrap gap-2"
      >
        {BRIEF_DELIVERABLES.map((key) => (
          <FilterChip
            key={key}
            pressed={chosen.includes(key)}
            disabled={FIXED.includes(key) || pending}
            onClick={() => toggle(key)}
          >
            {labels[key]}
          </FilterChip>
        ))}
      </div>
      <Button size="sm" variant="outline" className="self-end" onClick={onDone}>
        {t.cards.done}
      </Button>
    </div>
  );
}
