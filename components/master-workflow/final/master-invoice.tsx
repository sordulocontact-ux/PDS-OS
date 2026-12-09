"use client";

import {
  IconCalendarDays,
  IconFile,
  IconMoneyBillCoin,
  IconShieldCheck,
} from "nucleo-sharp-essential";

import { agreedParts, ribRow } from "@/components/invoices/invoice-card";
import { InvoiceForm } from "@/components/invoices/invoice-form";
import { PayForm } from "@/components/invoices/pay-form";
import { RibConfirmForm } from "@/components/invoices/rib-confirm-form";
import { buttonVariants } from "@/components/ui/button";
import { DialogButton } from "@/components/ui/dialog-button";
import { DocumentCard } from "@/components/ui/document-card";
import { FactCard, FactCards, FactSlot } from "@/components/ui/fact-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { invoices } from "@/lib/i18n/fr/invoices";
import { masterInvoice } from "@/lib/i18n/fr/master-invoice";
import { invoiceAnchor } from "@/lib/invoices/href";
import type { ProjectInvoice, ProjectInvoicesView } from "@/lib/invoices/types";
import { formatDay, formatShortInstant } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

const fr = { invoices, masterInvoice };

const t = fr.invoices.team;
const d = fr.masterInvoice.doc;

/**
 * The engineer's invoice at the Master final, as the proto draws it (audit
 * Master du 04/12/2026, M-G11, `invoiceBlock`): asked, a dashed slot « En
 * attente de Karim Haddou : la déposer sur son lien » with « Ajouter une
 * facture reçue autrement »; received, a document — amount against the
 * rate, received on, the RIB (the direction only), the PDF — with, at its
 * foot, the new RIB to check by phone then « Marquer comme payée » for the
 * direction, or who pays for the others. Same forms and server actions as
 * the shared InvoicePanel (the Juridique keeps that one).
 */
export function MasterInvoice({
  projectId,
  invoice: i,
  view,
}: {
  projectId: string;
  invoice: ProjectInvoice;
  view: Pick<ProjectInvoicesView, "isDirection" | "canAdd" | "direction">;
}) {
  const direction = view.direction ?? t.direction;
  const amount = i.expected ? formatAmount(i.expected.total) : null;
  if (!i.receivedAt)
    return (
      <div id={invoiceAnchor(i.id)} className="scroll-mt-24">
        <FactCards>
          <FactSlot
            label={d.slot(i.contactName, amount)}
            icon={IconFile}
            actionText={d.awaited(i.contactName)}
            emptyLabel={d.awaited(i.contactName)}
            action={
              view.canAdd ? (
                <DialogButton
                  label={t.other}
                  variant="outline"
                  size="sm"
                  title={t.other}
                >
                  {(close) => (
                    <InvoiceForm
                      onCancel={close}
                      target={{ kind: "team", invoiceId: i.id, projectId }}
                      expectedCents={i.expected?.total ?? null}
                      holder={i.contactName}
                      rib={
                        i.bankState === "none"
                          ? null
                          : {
                              value:
                                i.bankState === "pending"
                                  ? t.ribTeamPending
                                  : t.ribTeamVerified,
                              source: t.ribTeamSource,
                            }
                      }
                    />
                  )}
                </DialogButton>
              ) : undefined
            }
          />
        </FactCards>
      </div>
    );
  const conform = i.expected !== null && i.amountCents === i.expected.total;
  const rib = ribRow(i);
  const pending = i.bankState === "pending";
  const foot = i.paidOn ? null : pending ? (
    view.isDirection && i.bank?.pending ? (
      <RibConfirmForm
        projectId={projectId}
        accountId={i.bank.pending.id}
        name={i.contactName}
      />
    ) : (
      <p className="text-body-sm text-[color:var(--text-secondary)]">
        {t.waitConfirm(direction, i.contactName)}
      </p>
    )
  ) : view.isDirection ? (
    <DialogButton label={t.pay} size="sm" title={t.payTitle}>
      {(close) => (
        <PayForm
          onCancel={close}
          projectId={projectId}
          invoiceId={i.id}
          receivedOn={i.receivedOn!}
        />
      )}
    </DialogButton>
  ) : (
    <p className="text-body-sm text-[color:var(--text-secondary)]">
      {t.waitPay(direction, i.contactName, formatDay(i.dueOn!))}
    </p>
  );
  return (
    <div id={invoiceAnchor(i.id)} className="scroll-mt-24">
      <DocumentCard
        name={t.card(i.number ?? "", i.contactName)}
        action={
          i.paidOn ? (
            <StatusBadge tone="success">
              {t.paidValue(formatDay(i.paidOn))}
            </StatusBadge>
          ) : (
            <StatusBadge tone={pending ? "warning" : "info"}>
              {t.dueValue(formatDay(i.dueOn!))}
            </StatusBadge>
          )
        }
      >
        <div className="p-3.5 modern:p-4">
          <FactCards>
            <FactCard
              label={t.amount}
              icon={IconMoneyBillCoin}
              value={formatAmount(i.amountCents ?? 0)}
              note={
                !i.expected
                  ? t.noEngaged
                  : conform
                    ? agreedParts(i.expected)
                    : t.gap(
                        i.origin,
                        formatAmount(i.expected.total),
                        i.contactName,
                        i.reason,
                      )
              }
              state={
                i.expected
                  ? conform
                    ? { tone: "success", label: t.states.conform }
                    : { tone: "warning", label: t.states.gap }
                  : null
              }
            />
            <FactCard
              label={d.received}
              icon={IconCalendarDays}
              value={
                i.viaLink
                  ? formatShortInstant(i.receivedAt)
                  : formatDay(i.receivedOn!)
              }
              note={i.viaLink ? d.viaLink : d.otherwise(i.receivedBy)}
            />
            {view.isDirection && (
              <FactCard
                label={t.rib}
                icon={IconShieldCheck}
                value={rib.value}
                state={
                  pending
                    ? { tone: "warning", label: d.ribPending }
                    : rib.state
                      ? { tone: "success", label: d.ribVerified }
                      : null
                }
                note={
                  rib.iban && (
                    <details>
                      <summary className="cursor-pointer">{t.fullIban}</summary>
                      <span className="font-mono tabular-nums select-all">
                        {rib.iban.replace(/(.{4})/g, "$1 ").trim()}
                      </span>
                    </details>
                  )
                }
              />
            )}
            {i.fileName && (
              <FactCard
                label={d.pdf}
                icon={IconFile}
                value={<span className="break-all">{i.fileName}</span>}
                action={
                  i.fileUrl ? (
                    <a
                      href={i.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      {t.pdf}
                    </a>
                  ) : undefined
                }
              />
            )}
            {i.paidOn && i.proofUrl && (
              <FactCard
                label={t.proof}
                icon={IconFile}
                value={i.proofName ?? t.proofLink}
                note={i.paidBy}
                action={
                  <a
                    href={i.proofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    {t.proofLink}
                  </a>
                }
              />
            )}
          </FactCards>
        </div>
        {foot && (
          <div className="flex flex-col items-start gap-3 border-t border-[color:var(--border-hairline)] p-3.5 modern:p-4">
            {foot}
          </div>
        )}
      </DocumentCard>
    </div>
  );
}
