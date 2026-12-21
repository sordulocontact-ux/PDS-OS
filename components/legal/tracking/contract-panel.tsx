"use client";

import Link from "next/link";
import { useTransition, type ReactNode } from "react";
import { toast } from "@/components/ui/toast";

import { ClauseForm } from "@/components/legal/contracts/clause-form";
import { ContractDocumentCard } from "@/components/legal/contracts/contract-document-card";
import { ContractAwaiting } from "@/components/legal/signed-returns/contract-awaiting";
import {
  ContractSend,
  type ContractMailDraft,
} from "@/components/legal/signed-returns/contract-send";
import { usePublishResult } from "@/components/shell/module/result-banner";
import { Button } from "@/components/ui/button";
import { DecisionPanel } from "@/components/ui/decision-panel";
import { ReturnCallout } from "@/components/ui/return-callout";
import { ToneCallout } from "@/components/ui/tone-callout";
import { routes } from "@/lib/auth/redirects";
import { legalParticipationsHref } from "@/lib/ui/legal-steps";
import { advanceContract } from "@/lib/contracts/actions";
import type { ContractProof } from "@/lib/contracts/proof";
import { legal } from "@/lib/i18n/fr/legal";
import { legalContracts } from "@/lib/i18n/fr/legal-contracts";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { legalDocuments } from "@/lib/i18n/fr/legal-documents";
import {
  generateLegalContract,
  saveAgreementFee,
  saveAgreementValue,
} from "@/lib/legal/contracts/actions";
import { contractFix } from "@/lib/legal/contracts/fix";
import { amountInput } from "@/lib/utils/money";
import type { ContractCardData } from "@/lib/legal/contracts/document-card";
import type { WriteResult } from "@/lib/utils/write-result";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";

const fr = {
  legal,
  legalContracts,
  legalDemarches,
  legalDocuments,
};

/**
 * One person's contract in their démarche, as ONE card « Contrat » (proto
 * validé par Sacha le 17/12/2026: its state, its « ⋯ » `menu`, its text,
 * then every gesture of the moment under it — never a block beside it).
 * Once
 * generated, the document in head of the card at every step that follows
 * (name, version, « Voir le PDF », its values with their source, « Changé
 * depuis la v1 »); read and submitted — a clause changed in place, the
 * direction's return signed at the top — validated by the direction, sent
 * (the way it went is its proof of sending), then its signed copy and its
 * proof dropped here and the contract marked signed.
 */
export function ContractPanel({
  projectId,
  row,
  canValidate,
  organizationId,
  proof,
  card,
  invoice,
  draft = null,
  personLink,
  menu,
  direction = fr.legalDemarches.direction,
}: {
  projectId: string;
  row: AgreementRow;
  canValidate: boolean;
  organizationId: string | null;
  proof: ContractProof | null;
  card: ContractCardData | null;
  // The invoice block, once the contract is signed (J10).
  invoice?: ReactNode;
  // The e-mail « Envoyer à … » will send (null: PDS OS cannot e-mail them).
  draft?: ContractMailDraft | null;
  // The person's page (/c/), THE link of the démarche: deposited signed there.
  personLink?: ReactNode;
  // Who signs for PDS (« Claire Morel », else « la direction »).
  direction?: string;
  // The card's « ⋯ » (CardMenu).
  menu?: ReactNode;
}) {
  const t = fr.legal.panels.contract;
  const d = fr.legalDocuments.contract;
  const [pending, startTransition] = useTransition();
  const contractId = row.contract?.id ?? null;

  const publish = usePublishResult();
  const run = (action: () => Promise<WriteResult>) =>
    startTransition(async () => {
      const result = await action();
      if (!result.ok) return void toast.error(result.error ?? t.failed);
      publish(result);
    });
  const advance = (
    action: "submit" | "send" | "sign" | "countersign",
    extra?: { comment?: string; signedOn?: string; checked?: boolean },
  ) =>
    contractId && run(() => advanceContract({ contractId, action, ...extra }));

  // The contract's page is reached from its document card (« Fiche du
  // contrat », JUR-17), its PDF seen there in a new tab: no « Ouvrir le
  // contrat » under it any more (Sacha, 06/11/2026).
  const fix = contractFix(row, projectId);
  // The document in head, from its generation on (rule 18).
  const documentCard = (
    footer?: ReactNode,
    { textless = false, flush = false } = {},
  ) =>
    card && (
      <ContractDocumentCard
        row={row}
        data={card}
        fix={fix}
        proof={proof}
        footer={footer}
        textless={textless}
        flushFooter={flush}
        menu={menu}
      />
    );
  // A guest artist whose accord is awaited (§ 3.5 of Ibé's 18/11/2026): the
  // contract is not drafted before, so no gesture of drafting, only the wait.
  const awaiting = row.awaitingAgreement && (
    <ToneCallout tone="info">
      {fr.legalContracts.agreements.awaitingGuest(
        row.name,
        row.awaitingAgreement.map((label) => `« ${label} »`).join(", "),
      )}{" "}
      <Link
        href={legalParticipationsHref(projectId)}
        className="underline underline-offset-2"
      >
        {fr.legalContracts.agreements.awaitingWhere}
      </Link>
    </ToneCallout>
  );
  const toGenerate = (footer?: ReactNode) => (
    <ContractDocumentCard
      row={row}
      data={null}
      fix={fix}
      menu={menu}
      // The fee in its place in the text; changed from « ⋯ » too.
      fee={
        row.contract
          ? undefined
          : {
              value: row.proposal.feeCents
                ? amountInput(row.proposal.feeCents)
                : "",
              onSave: (value) => saveAgreementFee(projectId, row.key, value),
            }
      }
      write={
        row.contract || !row.needId
          ? undefined
          : (field, value) =>
              saveAgreementValue({ projectId, key: row.key, field, value })
      }
      footer={
        awaiting || footer ? (
          <>
            {awaiting}
            {footer}
          </>
        ) : undefined
      }
    />
  );

  switch (row.state) {
    case "not_needed":
      return <ToneCallout tone="neutral">{t.notNeeded}</ToneCallout>;
    // Straight to this person's decision, opened (PDS MIC 3, 08: no
    // circular return through the Plan d'action).
    case "unmapped":
      return (
        <ToneCallout tone="info">
          {fr.legalContracts.agreements.decisions.toDecideHere}{" "}
          <Link
            href={`${routes.projectLegalStep(projectId, "plan")}?ouvrir=${encodeURIComponent(row.key)}#legal-contracts`}
            className="underline underline-offset-4"
          >
            {fr.legalContracts.agreements.decisions.goTo}
          </Link>
        </ToneCallout>
      );
    // What is missing, each value at its source (its card's rows).
    case "needs_info":
      return toGenerate();
    case "ready_to_generate":
      // Only on abandoned titles: nothing to draft (the démarche is
      // struck out, « Le titre est abandonné »).
      if (row.awaitingAgreement || row.onlyAbandoned) return toGenerate();
      return toGenerate(
        <Button
          className="self-start"
          disabled={pending}
          aria-busy={pending || undefined}
          onClick={() =>
            run(() => generateLegalContract(projectId, row.needId!))
          }
        >
          {fr.legalContracts.agreements.generate}
        </Button>,
      );
    case "draft":
      // The direction's return first, then changing a clause, the sending
      // last (one card, Sacha 17/12/2026).
      return documentCard(
        <>
          {card?.review && (
            <ReturnCallout
              by={card.review.by}
              outcome={d.returnVerb}
              note={card.review.note}
            />
          )}
          {card && contractId && (
            <ClauseForm
              projectId={projectId}
              contractId={contractId}
              body={card.body}
            />
          )}
          <Button
            className="self-start"
            disabled={pending}
            onClick={() => advance("submit")}
          >
            {card?.review
              ? d.resubmit
              : fr.legalDemarches.cards.submitTo(direction)}
          </Button>
        </>,
      );
    case "review_required":
      // Whom it waits for is said by the person's card (proto validé le
      // 07/12/2026: the detail repeats nothing of it).
      if (!canValidate) return documentCard();
      return (
        <>
          {/* The decision under the document (PRINCIPES 4); what to change
              is asked only after « Demander une modification » (proto
              validé le 07/12/2026), never a field at rest. */}
          {documentCard(
            <DecisionPanel
              id={`contract-${row.key}`}
              title={null}
              reasonInDialog
              commentLabel={d.changesLabel}
              commentRequired={t.changesMissing}
              outcomes={[
                { kind: "approve", label: t.approve, done: d.approved },
                {
                  kind: "request_changes",
                  label: t.requestChanges,
                  done: d.changesSent,
                },
              ]}
              onDecide={async (kind, comment) => {
                if (!contractId) return { ok: false, error: t.failed };
                const result = await advanceContract({
                  contractId,
                  action: kind === "approve" ? "approve" : "request_changes",
                  comment: comment || undefined,
                });
                // Kept whole: what follows is said by the panel.
                return result.ok
                  ? result
                  : { ok: false, error: result.error ?? t.failed };
              }}
            />,
          )}
        </>
      );
    // Sent as validated: the person signs first, then PDS (Ibé, 07/11/2026).
    // Validated: folded, read on demand (proto validé le 07/12/2026).
    case "ready_for_signature":
      return documentCard(
        contractId && (
          <ContractSend
            projectId={projectId}
            contractId={contractId}
            person={row.name}
            draft={draft}
            bare
          />
        ),
        { flush: true },
      );
    case "signature_pending":
      return documentCard(
        <>
          {contractId && (
            <ContractAwaiting
              person={row.name}
              contractId={contractId}
              organizationId={organizationId}
              proof={proof}
              pending={pending}
              onSign={(signedOn, checked) =>
                advance("sign", { signedOn, checked })
              }
              version={card?.version ?? null}
              canCountersign={canValidate}
              direction={direction}
              onCountersign={() => advance("countersign")}
              personLink={personLink}
            />
          )}
        </>,
      );
    default:
      // Done: its state in its head, no text, its invoice (audit, G14).
      return documentCard(invoice, { textless: true });
  }
}
