"use client";

import {
  IconBell,
  IconMinus,
  IconPenWriting2,
  IconPhone,
} from "nucleo-sharp-essential";
import { useState, useTransition } from "react";

import { IconDisc, IconUserPlus } from "@/components/icons";
import type { RowNudges } from "@/components/projects/titles/board-row-menu";
import type {
  Credit,
  MoveTarget,
} from "@/components/projects/titles/board-rows";
import { MoveParticipationForm } from "@/components/projects/titles/move-participation-form";
import { PlanCallDialog } from "@/components/projects/titles/recap-edits";
import { ParticipationStatusForm } from "@/components/projects/titles/title-forms";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormDialog } from "@/components/ui/form-dialog";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { toast } from "@/components/ui/toast";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { nudgeDealNegotiator } from "@/lib/deals/nudge-actions";
import type { SharedNegotiationCall } from "@/lib/deals/negotiation-call-rules";
import { dealCalls } from "@/lib/i18n/fr/deal-calls";
import { deals } from "@/lib/i18n/fr/deals";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import { setTitleParticipationStatus } from "@/lib/projects/participation-actions";
import { isActiveParticipation } from "@/lib/projects/participation-rules";
import type { RecapParticipation } from "@/lib/projects/recap-rules";
import { abandonProjectTitle } from "@/lib/projects/title-actions";
import { nudgeTitleParticipation } from "@/lib/projects/title-nudge-actions";

const fr = { dealCalls, deals, dialogs, projectTitles };

/** « ⋯ » of an artist's row and of its side sheet: « Caler le call » when
 * the row may plan it (`call`, Maël 25/11/2026: no button in the table),
 * « Relancer <artiste> » when its Contrat is late (`nudge.person`: the
 * person's private page e-mailed again, nudgeTitleParticipation),
 * « Relancer <négociateur> » when its Négociation is late
 * (`nudge.negotiator`: nudgeDealNegotiator), the artist's gestures
 * — change its status (modal), move it off a title « à nommer » onto a son
 * (`move`, 03/12/2026), withdraw it from the title (détacher, confirmed) or
 * bring a declined or withdrawn one back (rattacher, at once, « À
 * contacter » again) — then its title's (`titleActions`). */
export function TitleRowMenu({
  projectId,
  participation,
  label,
  credit,
  canManage,
  call,
  titleActions,
  move = null,
  nudge = null,
  empties = null,
}: {
  projectId: string;
  participation: RecapParticipation;
  label: string;
  credit: Credit;
  // The artist's own gestures (not on a title abandoned).
  canManage: boolean;
  // « Caler le call »'s shared data, when the row may plan it.
  call: SharedNegotiationCall | null;
  titleActions: RowAction[];
  // « Déplacer sur un son »: the sons it may move onto; `alone`, its title
  // is then abandoned (said before).
  move?: { targets: MoveTarget[]; alone: boolean } | null;
  // « Relancer »: who, its Contrat or its Négociation being late.
  nudge?: RowNudges | null;
  // Its title's id when withdrawing him leaves it empty, without a sound.
  empties?: string | null;
}) {
  const t = fr.projectTitles.participations;
  const [open, setOpen] = useState<
    "status" | "move" | "withdraw" | "call" | null
  >(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [drop, setDrop] = useState(true);
  const close = () => {
    setOpen(null);
    setError(null);
  };
  const setStatus = (status: "withdrawn" | "proposed", done: string) =>
    startTransition(async () => {
      const result = await setTitleParticipationStatus({
        projectId,
        participationId: participation.id,
        status,
      });
      if (!result.ok) {
        if (status === "withdrawn") return void setError(result.error);
        return void toast.error(result.error);
      }
      if (status === "withdrawn" && empties && drop) {
        const dropped = await abandonProjectTitle({
          projectId,
          titleId: empties,
          reason: fr.projectTitles.guest.abandonedReason,
        });
        if (!dropped.ok) toast.error(dropped.error);
      }
      // A credit written on the way is said by the action's own message;
      // the period added as usePublishResult does.
      toast.success(`${status === "proposed" ? done : (result.done ?? done)}.`);
      close();
    });
  const remind = () =>
    startTransition(async () => {
      const result = await nudgeTitleParticipation(projectId, participation.id);
      if (!result.ok) return void toast.error(result.error);
      if (result.notice) return void toast.warning(result.notice);
      // The e-mail's own words (« Rappel envoyé par e-mail »).
      if (result.done) toast.success(`${result.done}.`);
    });
  // The negotiator's nudge: its toast on success, its refusal (once a
  // day) in a toast too, the menu having no place for it.
  const negotiatorNudge = useWriteSubmit(undefined, "");
  const remindNegotiator = (target: { dealId: string; name: string }) =>
    negotiatorNudge.run(async () => {
      const result = await nudgeDealNegotiator(target.dealId, target.name);
      if (!result.ok) toast.error(result.error);
      return result;
    });
  const nudges: RowAction[] = [
    ...(nudge?.negotiator
      ? [
          {
            key: "nudge-negotiator",
            label: fr.deals.nudge.action(nudge.negotiator.name),
            icon: IconBell,
            onSelect: () =>
              nudge.negotiator && remindNegotiator(nudge.negotiator),
          },
        ]
      : []),
    ...(nudge?.person
      ? [
          {
            key: "nudge",
            label: fr.projectTitles.board.nudge.person(
              participation.artist.name,
            ),
            icon: IconBell,
            onSelect: remind,
          },
        ]
      : []),
  ];
  const active = isActiveParticipation(participation.status);
  const accord = participation.recap.accord;
  const planCall: RowAction[] =
    call && accord
      ? [
          {
            key: "call",
            label: fr.dealCalls.negotiation.button,
            icon: IconPhone,
            onSelect: () => setOpen("call"),
          },
        ]
      : [];
  const own: RowAction[] = canManage
    ? [
        {
          key: "status",
          label: t.status.action,
          icon: IconPenWriting2,
          onSelect: () => setOpen("status"),
        },
        ...(move && move.targets.length > 0
          ? [
              {
                key: "move",
                label: t.move.action,
                icon: IconDisc,
                onSelect: () => setOpen("move"),
              },
            ]
          : []),
        active
          ? {
              key: "withdraw",
              label: t.withdraw.action,
              icon: IconMinus,
              onSelect: () => setOpen("withdraw"),
            }
          : {
              key: "reattach",
              label: t.reattach.action,
              icon: IconUserPlus,
              onSelect: () => setStatus("proposed", t.reattach.done),
            },
      ]
    : [];

  return (
    <>
      <RowActions
        label={t.menu(participation.artist.name, label)}
        actions={[...planCall, ...nudges, ...own, ...titleActions]}
      />
      {call && accord && (
        <PlanCallDialog
          shared={call}
          accord={accord}
          open={open === "call"}
          onOpenChange={(next) => !next && close()}
        />
      )}
      {canManage && (
        <>
          <FormDialog
            open={open === "status"}
            onOpenChange={(next) => !next && close()}
            title={t.status.title(participation.artist.name, label)}
            description={t.status.description(credit.mode, credit.shared)}
            closeLabel={fr.dialogs.close}
          >
            <ParticipationStatusForm
              projectId={projectId}
              participation={participation}
              onDone={close}
            />
          </FormDialog>
          {move && move.targets.length > 0 && (
            <FormDialog
              open={open === "move"}
              onOpenChange={(next) => !next && close()}
              title={t.move.title(participation.artist.name)}
              description={move.alone ? t.move.description(label) : undefined}
              closeLabel={fr.dialogs.close}
            >
              <MoveParticipationForm
                projectId={projectId}
                participationId={participation.id}
                artistName={participation.artist.name}
                targets={move.targets}
                onDone={close}
              />
            </FormDialog>
          )}
          <ConfirmDialog
            open={open === "withdraw"}
            onOpenChange={(next) => !next && close()}
            title={t.withdraw.title(participation.artist.name, label)}
            description={t.withdraw.description}
            cancelLabel={fr.dialogs.cancel}
            closeLabel={fr.dialogs.close}
            confirmLabel={t.withdraw.submit}
            pendingLabel={t.withdraw.pending}
            pending={pending}
            error={error}
            onConfirm={() => setStatus("withdrawn", t.withdraw.done)}
          >
            {empties && (
              <CheckboxField
                pick
                label={fr.projectTitles.guest.abandonTitle}
                checked={drop}
                onChange={setDrop}
              />
            )}
          </ConfirmDialog>
        </>
      )}
    </>
  );
}
