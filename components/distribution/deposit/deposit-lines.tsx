import { IconCheck } from "nucleo-sharp-essential";
import { Fragment } from "react";

import { AddProof } from "@/components/distribution/deposit/add-proof";
import { AnswerLine } from "@/components/distribution/deposit/answer-line";
import { WithdrawButton } from "@/components/distribution/declaration-forms";
import type { DistributionContext } from "@/lib/distribution/journey-context";
import {
  evidenceOf,
  ORCHARD_ANSWERS as ANSWERS,
  type Declaration,
  type OrchardAnswer as Answer,
} from "@/lib/distribution/tracking";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { formatDay } from "@/lib/utils/day";

const fr = { distribution, distributionJourney };

const t = fr.distributionJourney.deposit;

const KIND_OF: Record<Answer, "received" | "outcome" | "delivered"> = {
  received: "received",
  accepted: "outcome",
  platforms_delivered: "delivered",
};

const todayIso = () => new Date().toISOString().slice(0, 10);

/**
 * The deposit and The Orchard's answers as lines (audit du 04/12/2026,
 * lot 8, proto `ptDepot`): « Dépôt déclaré » with its day, identifier and
 * proof, then Reçu, Accepté, Livré aux plateformes — each declared one with
 * its day and proof, the next with « Noter sa réponse », the others « Pas
 * encore ». A proof is added to a declaration that has none, never
 * replaced; a declaration made by mistake is withdrawn with its reason.
 */
export function DepositLines({ ctx }: { ctx: DistributionContext }) {
  const cycle = ctx.cycle;
  if (!cycle?.deposit) return null;
  const org = ctx.tracking.organizationId;
  const canEdit = ctx.tracking.canEdit && org !== null;
  const declared = (k: Answer): Declaration | null => {
    const d = cycle[KIND_OF[k]];
    return d && (k !== "accepted" || d.kind === "accepted") ? d : null;
  };
  const next = ANSWERS.find((k) => !declared(k)) ?? null;
  const tools = (d: Declaration, withdraw: boolean) =>
    canEdit && org ? (
      <span className="flex flex-wrap items-center gap-3">
        {d.proof?.href && (
          <a href={d.proof.href} target="_blank" rel="noreferrer" className="text-caption underline underline-offset-4">
            {t.seeProof}
          </a>
        )}
        {evidenceOf(d) === "declared" && (
          <AddProof projectId={ctx.project.id} organizationId={org} declarationId={d.id} />
        )}
        {withdraw && <WithdrawButton projectId={ctx.project.id} declarationId={d.id} />}
      </span>
    ) : null;
  const done = (label: string, d: Declaration, withdraw: boolean) => (
    <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
        <IconCheck aria-hidden className="size-4 shrink-0 text-[color:var(--tone-success-fg)]" />
        <b className="font-semibold">{label}</b>
        <span className="text-caption text-[color:var(--text-secondary)]">
          {t.declaredLine(
            d.declaredOn ? formatDay(d.declaredOn) : null,
            d.orchardId,
            evidenceOf(d) === "proven",
          )}
          {d.source ? ` · ${fr.distribution.tracking.sources[d.source]}` : ""}
        </span>
      </span>
      {tools(d, withdraw)}
    </li>
  );
  return (
    <ul className="flex flex-col divide-y divide-[color:var(--border-hairline)] overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card">
      {done(t.declared, cycle.deposit, true)}
      {ANSWERS.map((k) => {
        const d = declared(k);
        if (d) return <Fragment key={k}>{done(t.answers[k], d, true)}</Fragment>;
        if (k === next && canEdit && org)
          return <AnswerLine key={k} projectId={ctx.project.id} organizationId={org} kind={k} today={todayIso()} />;
        return (
          <li key={k} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[color:var(--text-tertiary)]">
            <span>{t.answers[k]}</span>
            <span className="text-caption">{t.notYet}</span>
          </li>
        );
      })}
    </ul>
  );
}
