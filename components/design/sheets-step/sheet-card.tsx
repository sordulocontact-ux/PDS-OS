import { DesignDecision } from "@/components/design/design-decision";
import { SheetActions } from "@/components/design/sheets-step/sheet-actions";
import {
  SheetItemForm,
  SheetItemRead,
} from "@/components/design/sheets-step/sheet-item-row";
import { StepSection } from "@/components/shell/journey/step-section";
import { DocumentCard } from "@/components/ui/document-card";
import { FactRows } from "@/components/ui/fact-row";
import { ReturnCallout } from "@/components/ui/return-callout";
import { Rows } from "@/components/ui/rows";
import { StatusDot } from "@/components/ui/status-dot";
import type { DesignJourneyContext } from "@/lib/design/journey-context";
import { SHEET_PHASE_TONE } from "@/lib/design/sheet-phase";
import type { SheetView } from "@/lib/design/sheet-views";
import { designSteps } from "@/lib/i18n/fr/design-steps";
import { formatDay } from "@/lib/utils/day";

import { SheetErrorsProvider } from "./sheet-errors";
import { SheetForm } from "./sheet-form";
import { SheetHead } from "./sheet-head";
import { SheetMenu } from "./sheet-menu";
import { SheetRead } from "./sheet-read";
import { SheetSend } from "./sheet-send";

const fr = { designSteps };

const t = fr.designSteps.sheets;

/**
 * One Fiche, in its action's point « Fiche », in a column of reading width:
 * the reader's gesture first (who writes it, to designate; « Écrire la
 * fiche »; « En attente de … »), then the form whose controls are in sight
 * (SheetForm, Sacha 31/12/2026) — or, sent, a document « Fiche · Clip · V1 »
 * read line by line, the direction deciding at its foot. The validation sends
 * it to the Production by itself (20261206100301); a sheet validated before
 * keeps « Transférer en Production ». A series keeps its elements, a version
 * its « ⋯ ».
 */
export function SheetCard({
  ctx,
  view: v,
  canWrite,
  canDesignate = canWrite,
  publishDay = null,
}: {
  ctx: DesignJourneyContext;
  view: SheetView;
  canWrite: boolean;
  // The day its action comes out: said under the delivery date.
  publishDay?: string | null;
  // The owner designates who writes it as soon as the Brief de sortie is
  // validated, before the Conception is open (B1: the designation opens it,
  // designateDesignResponsible).
  canDesignate?: boolean;
}) {
  const { facts, phase } = v;
  const sheet = facts.sheet;
  const projectId = ctx.project.id;
  const me = ctx.access.personId;
  const isResponsible = v.responsible?.personId === me;
  const isValidator = v.validators.some((x) => x.personId === me);
  const validator = v.validators[0] ?? null;
  const editable = canWrite && isResponsible && phase.editable;
  const latest = facts.versions.find((x) => x.status !== "withdrawn") ?? null;
  const last = latest?.decisions.at(-1) ?? null;
  const returned = phase.phase === "changes" || phase.phase === "refused";
  const sent =
    phase.phase === "submitted" ||
    phase.phase === "approved" ||
    phase.phase === "transferred";
  const missing = v.fields
    .filter((f) => f.required && !f.text)
    .map((f) => f.key);
  const status =
    phase.phase === "submitted"
      ? t.cards.toValidate
      : phase.phase === "approved" || phase.phase === "transferred"
        ? t.cards.validated
        : returned
          ? t.cards.changes
          : t.cards.draft;
  const owner = ctx.isOwner && canWrite;
  const menu = (
    <SheetMenu
      projectId={projectId}
      sheetId={sheet.id}
      title={sheet.title}
      change={
        owner && v.responsible && !sent
          ? {
              members: ctx.people.members,
              current: {
                personId: v.responsible.personId,
                name: v.responsible.name,
              },
            }
          : null
      }
      newVersion={
        canWrite &&
        isResponsible &&
        (phase.phase === "approved" || phase.phase === "transferred")
          ? phase.version + 1
          : null
      }
    />
  );
  return (
    <SheetErrorsProvider>
      <section
        id={`sheet-${sheet.id}`}
        aria-label={sheet.title}
        className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <SheetHead
              ctx={ctx}
              view={v}
              canDesignate={canDesignate}
              editable={editable}
              isValidator={isValidator}
            />
          </div>
          {menu}
        </div>
        {v.deliverable?.status === "to_qualify" && (
          <p className="text-caption text-[color:var(--text-secondary)]">
            {t.toQualify(
              fr.designSteps.home.addedBy(
                v.deliverable.origin === "strategy"
                  ? ""
                  : fr.designSteps.home.form.origins[v.deliverable.origin],
                ctx.nameOf(v.deliverable.createdBy) || "—",
                v.deliverable.note ?? "—",
              ),
            )}
          </p>
        )}
        {returned && last && (
          <ReturnCallout
            by={ctx.nameOf(last.decidedBy) || "—"}
            outcome={t.changes.toLowerCase()}
            note={last.comment ?? ""}
          />
        )}
        {editable ? (
          <SheetForm
            projectId={projectId}
            sheetId={sheet.id}
            fields={v.fields}
            deliveryLimit={v.deliveryLimit}
            publishDay={publishDay}
          />
        ) : sent ? (
          <DocumentCard
            name={t.cards.doc(sheet.title, phase.version)}
            action={
              <StatusDot
                tone={SHEET_PHASE_TONE[phase.phase]}
                label={status}
                showLabel
              />
            }
          >
            <SheetRead fields={v.fields} flush />
          </DocumentCard>
        ) : (
          <SheetRead fields={v.fields} />
        )}
        {v.items.length > 0 && (
          <StepSection title={t.series_}>
            {editable ? (
              <Rows>
                {v.items.map((item) => (
                  <SheetItemForm
                    key={item.id}
                    projectId={projectId}
                    item={{
                      id: item.id,
                      title: item.title,
                      objective: item.objective,
                      date: item.publish_date,
                      proposed: item.proposedDate,
                    }}
                  />
                ))}
              </Rows>
            ) : (
              <FactRows>
                {v.items.map((item) => {
                  const date =
                    item.publish_date ?? item.proposedDate?.date ?? null;
                  return (
                    <SheetItemRead
                      key={item.id}
                      line={t.itemLine(item.title, status)}
                      objective={item.objective}
                      dateText={date ? formatDay(date) : null}
                    />
                  );
                })}
              </FactRows>
            )}
          </StepSection>
        )}
        {editable && (
          <SheetSend
            projectId={projectId}
            sheetId={sheet.id}
            label={
              returned ? t.cards.resend : t.cards.send(validator?.name ?? "—")
            }
            missing={missing}
          />
        )}
        {phase.phase === "submitted" && latest && isValidator && (
          <DesignDecision
            id={`sheet-decision-${sheet.id}`}
            projectId={projectId}
            submissionId={latest.id}
            title={null}
            labels={{
              approve: t.approve,
              changes: t.changes,
              approved: t.approvedSent(sheet.title),
              changed: t.changesDone,
            }}
            commentLabel={t.cards.reason}
            commentHint={t.commentHint}
            commentRequired={t.changesRequired}
            reasonInDialog
          />
        )}
        {owner &&
          phase.phase === "approved" &&
          phase.transferred !== phase.version && (
            <SheetActions
              projectId={projectId}
              sheetId={sheet.id}
              title={sheet.title}
            />
          )}
      </section>
    </SheetErrorsProvider>
  );
}
