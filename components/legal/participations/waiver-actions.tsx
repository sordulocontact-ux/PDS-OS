"use client";

import { IconShieldCheck, IconXmark } from "nucleo-sharp-essential";
import { Fragment, useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { TextareaField } from "@/components/auth/textarea-field";
import { Button, ButtonRoll, buttonVariants } from "@/components/ui/button";
import { ViewLink } from "@/components/ui/view-link";
import { cn } from "@/lib/utils";
import { ChipChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FactList } from "@/components/ui/fact-list";
import { FormDialog } from "@/components/ui/form-dialog";
import { FormMore } from "@/components/ui/form-more";
import { FormRows } from "@/components/ui/form-row";
import { ReasonForm } from "@/components/ui/reason-form";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { routes } from "@/lib/auth/redirects";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { participationWaivers } from "@/lib/i18n/fr/participation-waivers";
import type { ContractGap, WaiverRequest } from "@/lib/legal/contract-gaps";
import {
  grantParticipationWaiver,
  refuseParticipationWaiverRequest,
  requestParticipationWaiver,
  revokeParticipationWaiver,
} from "@/lib/legal/waiver-actions";
import {
  WAIVER_SCOPES,
  type ParticipationWaiver,
  type WaiverScope,
} from "@/lib/projects/title-board-rules";
import { formatShortDate } from "@/lib/release/format";

const fr = { dialogs, participationWaivers };
const t = fr.participationWaivers;

type Open =
  { kind: "grant" } | { kind: "revoke"; waiver: ParticipationWaiver } | null;

/**
 * The direction's gestures on a participation whose contract is not
 * signed (lot 12): « Accorder une dérogation » for a scope not covered yet,
 * « Révoquer la dérogation de … » for each open one. Nothing for anyone
 * else (the database checks « validate » again).
 */
export function WaiverActions({
  projectId,
  participationId,
  artist,
  title,
  open: openWaivers,
  grantable,
}: {
  projectId: string;
  participationId: string;
  artist: string;
  // The title's name in the project.
  title: string;
  // Its open waivers (revocable).
  open: ParticipationWaiver[];
  // The scopes still to cover (none: « Accorder » is not offered).
  grantable: WaiverScope[];
}) {
  const [dialog, setDialog] = useState<Open>(null);
  const actions: RowAction[] = [
    ...(grantable.length > 0
      ? [
          {
            key: "grant",
            label: t.actions.grant,
            icon: IconShieldCheck,
            onSelect: () => setDialog({ kind: "grant" }),
          },
        ]
      : []),
    ...openWaivers.map((waiver) => ({
      key: `revoke-${waiver.id}`,
      label: t.actions.revoke(t.scopeOf[waiver.scope]),
      icon: IconXmark,
      onSelect: () => setDialog({ kind: "revoke" as const, waiver }),
    })),
  ];
  const close = (next: boolean) => {
    if (!next) setDialog(null);
  };
  return (
    <>
      <RowActions label={t.actions.label(artist)} actions={actions} />
      <FormDialog
        open={dialog?.kind === "grant"}
        onOpenChange={close}
        title={t.grant.title(artist, title)}
        closeLabel={fr.dialogs.close}
      >
        {dialog?.kind === "grant" && (
          <GrantForm
            projectId={projectId}
            participationId={participationId}
            grantable={grantable}
            onDone={() => setDialog(null)}
          />
        )}
      </FormDialog>
      <FormDialog
        open={dialog?.kind === "revoke"}
        onOpenChange={close}
        title={
          dialog?.kind === "revoke"
            ? t.revoke.title(t.scopeOf[dialog.waiver.scope], artist)
            : ""
        }
        closeLabel={fr.dialogs.close}
      >
        {dialog?.kind === "revoke" && (
          <RevokeForm
            projectId={projectId}
            waiver={dialog.waiver}
            onDone={() => setDialog(null)}
          />
        )}
      </FormDialog>
    </>
  );
}

/**
 * Where a missing contract is read as a blocker (the dossier, the releases,
 * « Prêt pour la sortie », the shoot), for each participation still
 * uncovered: the project's owner asks for a waiver; the direction grants it
 * or refuses the request; anyone else reads that it is asked.
 */
export function ContractWaiverButtons({
  projectId,
  gaps,
  scope = "release",
}: {
  projectId: string;
  gaps: ContractGap[];
  scope?: WaiverScope;
}) {
  const [open, setOpen] = useState<{
    kind: "grant" | "request" | "refuse";
    gap: ContractGap;
  } | null>(null);
  const many = gaps.length > 1;
  const close = () => setOpen(null);
  const gesture = (
    kind: "grant" | "request" | "refuse",
    gap: ContractGap,
    label: string,
  ) => (
    <Button
      type="button"
      variant="outline"
      size="sm"
      // Above a row's stretched link.
      className="relative z-10"
      onClick={() => setOpen({ kind, gap })}
    >
      {many ? `${label} · ${gap.artist}` : label}
    </Button>
  );
  const title = (gap: ContractGap, kind: "grant" | "request" | "refuse") =>
    t[kind].title(gap.artist, gap.title);
  return (
    <>
      {gaps.map((g) => (
        <Fragment key={g.participationId}>
          {g.request && (
            <span className="text-body-sm text-[color:var(--text-secondary)]">
              {g.viewer === "direction"
                ? t.request.by(g.request.by, g.request.reason)
                : t.request.pending}
            </span>
          )}
          {!g.confirmed && g.viewer && <AgreementFirst gap={g} many={many} />}
          {g.viewer === "direction" &&
            g.confirmed &&
            gesture("grant", g, t.actions.grant)}
          {g.viewer === "direction" &&
            g.request &&
            gesture("refuse", g, t.actions.refuse)}
          {g.viewer === "owner" &&
            g.confirmed &&
            !g.request &&
            gesture("request", g, t.actions.request)}
        </Fragment>
      ))}
      <FormDialog
        open={Boolean(open)}
        onOpenChange={(next) => !next && close()}
        title={open ? title(open.gap, open.kind) : ""}
        closeLabel={fr.dialogs.close}
      >
        {open?.kind === "grant" && (
          <GrantForm
            projectId={projectId}
            participationId={open.gap.participationId}
            grantable={[open.gap.request?.scope ?? scope]}
            asked={open.gap.request}
            onDone={close}
          />
        )}
        {open?.kind === "request" && (
          <RequestForm
            projectId={projectId}
            participationId={open.gap.participationId}
            scope={scope}
            onDone={close}
          />
        )}
        {open?.kind === "refuse" && open.gap.request && (
          <ReasonForm
            label={t.refuse.reason}
            submitLabel={t.refuse.submit}
            doneMessage={t.refuse.done}
            run={(reason) =>
              refuseParticipationWaiverRequest({
                projectId,
                requestId: open.gap.request!.id,
                reason,
              })
            }
            onDone={close}
          />
        )}
      </FormDialog>
    </>
  );
}

// Not confirmed: no waiver yet, the way to the guest's deal instead.
function AgreementFirst({ gap, many }: { gap: ContractGap; many: boolean }) {
  const words = many ? `${t.agreementFirst} · ${gap.artist}` : t.agreementFirst;
  return gap.dealId ? (
    <ViewLink
      href={routes.deal(gap.dealId)}
      className={cn(
        buttonVariants({ variant: "outline", size: "sm" }),
        "relative z-10",
      )}
    >
      <ButtonRoll>{words}</ButtonRoll>
    </ViewLink>
  ) : (
    <span className="text-body-sm text-[color:var(--text-secondary)]">
      {words}
    </span>
  );
}

function RequestForm({
  projectId,
  participationId,
  scope,
  onDone,
}: {
  projectId: string;
  participationId: string;
  scope: WaiverScope;
  onDone: () => void;
}) {
  const [missing, setMissing] = useState(false);
  const { pending, error, run } = useWriteSubmit(onDone, t.request.done);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onChange={() => setMissing(false)}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const reason = String(data.get("reason") ?? "").trim();
        setMissing(!reason);
        if (!reason) return;
        run(() =>
          requestParticipationWaiver({
            projectId,
            participationId,
            scope,
            reason,
            dueOn: String(data.get("dueOn") ?? ""),
          }),
        );
      }}
    >
      <FormRows>
        <TextareaField
          id={`waiver-ask-${participationId}`}
          name="reason"
          label={t.grant.reason}
          placeholder={t.grant.reasonPlaceholder}
          required
          maxLength={2000}
          rows={3}
          error={missing ? t.errors.reasonRequired : undefined}
        />
        <Field
          id={`waiver-ask-due-${participationId}`}
          name="dueOn"
          type="date"
          label={t.grant.due}
          min={todayIso()}
        />
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.request.submit}
        onCancel={onDone}
      />
    </form>
  );
}

function todayIso() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(
    new Date(),
  );
}

function GrantForm({
  projectId,
  participationId,
  grantable,
  asked,
  onDone,
}: {
  projectId: string;
  participationId: string;
  grantable: WaiverScope[];
  // The owner's request it answers: its reason and date, corrigeable.
  asked?: WaiverRequest | null;
  onDone: () => void;
}) {
  const [scope, setScope] = useState<WaiverScope>(grantable[0] ?? "shoot");
  const [missing, setMissing] = useState<{ reason?: true; due?: true }>({});
  const { pending, error, run } = useWriteSubmit(onDone, t.grant.done);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      // A field filled again clears its message.
      onChange={(event) => {
        const field = (event.target as unknown as { name?: string }).name;
        if (field === "reason" || field === "dueOn")
          setMissing((m) => ({
            ...(field === "reason" ? {} : { reason: m.reason }),
            ...(field === "dueOn" ? {} : { due: m.due }),
          }));
      }}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const reason = String(data.get("reason") ?? "").trim();
        const risk = String(data.get("risk") ?? "").trim();
        const dueOn = String(data.get("dueOn") ?? "");
        const gaps = {
          ...(reason ? {} : { reason: true as const }),
          ...(dueOn ? {} : { due: true as const }),
        };
        setMissing(gaps);
        if (gaps.reason || gaps.due) return;
        run(() =>
          grantParticipationWaiver({
            projectId,
            participationId,
            scope,
            reason,
            risk,
            dueOn,
          }),
        );
      }}
    >
      <FormRows>
        <ChipChoice
          name="scope"
          legend={t.grant.scope}
          required
          options={WAIVER_SCOPES.filter((s) => grantable.includes(s)).map(
            (s) => ({ value: s, label: t.scopes[s] }),
          )}
          value={scope}
          onChange={(next) => next && setScope(next)}
        />
        <TextareaField
          id={`waiver-reason-${participationId}`}
          name="reason"
          label={t.grant.reason}
          placeholder={t.grant.reasonPlaceholder}
          defaultValue={asked?.reason}
          aria-required
          maxLength={2000}
          rows={3}
          error={missing.reason ? t.errors.reasonRequired : undefined}
        />
        <Field
          id={`waiver-due-${participationId}`}
          name="dueOn"
          type="date"
          label={t.grant.due}
          defaultValue={asked?.dueOn ?? undefined}
          aria-required
          min={todayIso()}
          error={missing.due ? t.errors.dueRequired : undefined}
        />
        <FormMore
          items={[
            {
              key: "risk",
              label: t.grant.risk,
              content: (
                <TextareaField
                  id={`waiver-risk-${participationId}`}
                  name="risk"
                  label={t.grant.risk}
                  placeholder={t.grant.riskPlaceholder}
                  maxLength={2000}
                  rows={2}
                />
              ),
            },
          ]}
        />
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.grant.submit}
        onCancel={onDone}
      />
    </form>
  );
}

function RevokeForm({
  projectId,
  waiver,
  onDone,
}: {
  projectId: string;
  waiver: ParticipationWaiver;
  onDone: () => void;
}) {
  const { pending, error, run } = useWriteSubmit(onDone, t.revoke.done);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const reason = String(
          new FormData(event.currentTarget).get("reason") ?? "",
        ).trim();
        run(() =>
          revokeParticipationWaiver({
            projectId,
            waiverId: waiver.id,
            reason,
          }),
        );
      }}
    >
      <FactList
        facts={[
          { label: t.revoke.reasonLabel, value: waiver.reason },
          { label: t.revoke.due, value: formatShortDate(waiver.dueOn) },
          {
            label: t.revoke.grantedLabel,
            value: t.revoke.granted(
              waiver.grantedBy ?? "—",
              formatShortDate(waiver.grantedAt),
            ),
          },
        ]}
      />
      <FormRows>
        <TextareaField
          id={`waiver-revoke-${waiver.id}`}
          name="reason"
          label={t.revoke.reason}
          maxLength={2000}
          rows={2}
        />
      </FormRows>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.revoke.submit}
        onCancel={onDone}
      />
    </form>
  );
}
