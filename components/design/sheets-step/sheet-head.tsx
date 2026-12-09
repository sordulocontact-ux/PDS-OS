import { DesignateInline } from "@/components/design/people/designate-inline";
import { WaitingLine } from "@/components/marketing/action/locked-point";
import type { DesignJourneyContext } from "@/lib/design/journey-context";
import type { SheetView } from "@/lib/design/sheet-views";
import { designSteps } from "@/lib/i18n/fr/design-steps";

const fr = { designSteps };

const t = fr.designSteps.sheets;

/**
 * The head of a Fiche: what the reader does, or whom it waits for
 * (PRINCIPES 1). Nobody writes it yet: the owner designates who does (the
 * responsible créatif suggested, never assigned without the click), the
 * others wait for the owner. Then « Écrire la fiche » for its writer, « En
 * attente de Nadia Benali : écrire la fiche. » for the others, « En attente
 * de Claire Morel : valider la fiche. » once sent. The validator's decision
 * is at the foot, under the document.
 */
export function SheetHead({
  ctx,
  view: v,
  canDesignate,
  editable,
  isValidator,
}: {
  ctx: DesignJourneyContext;
  view: SheetView;
  canDesignate: boolean;
  editable: boolean;
  isValidator: boolean;
}) {
  const { phase } = v;
  const sheet = v.facts.sheet;
  const returned = phase.phase === "changes" || phase.phase === "refused";
  if (!v.responsible) {
    if (!(ctx.isOwner && canDesignate))
      return (
        <p className="text-[color:var(--text-secondary)]">
          {t.toDesignate(ctx.owner?.name ?? "—")}
        </p>
      );
    // The responsible créatif, else the project's creative team: a
    // suggestion, never an assignment without the click.
    const creative =
      ctx.people.direction.responsible ??
      ctx.people.suggestions.find((x) =>
        ctx.people.members.some((m) => m.personId === x.personId),
      ) ??
      null;
    return (
      <div id="a-vous">
        <DesignateInline
          projectId={ctx.project.id}
          scope="sheet"
          sheetId={sheet.id}
          name={`responsible-${sheet.id}`}
          label={t.responsibleLabel}
          members={ctx.people.members}
          suggestion={
            creative ? { personId: creative.personId, name: creative.name } : null
          }
          hint={creative ? t.suggestion(creative.name) : t.noSuggestion}
          done={Object.fromEntries(
            ctx.people.members.map((m) => [
              m.personId,
              t.designated(m.name, sheet.title),
            ]),
          )}
        />
      </div>
    );
  }
  if (editable)
    return (
      <h2
        id="a-vous"
        className="text-[length:var(--type-body-xl)] leading-[var(--type-body-xl-lh)] font-semibold"
      >
        {returned ? t.cards.fix : t.cards.write}
      </h2>
    );
  if (phase.phase === "submitted") {
    if (isValidator) return null;
    const validator = v.validators[0];
    return validator ? (
      <WaitingLine name={validator.name} todo={t.cards.waitValidate} />
    ) : null;
  }
  if (phase.phase === "approved" || phase.phase === "transferred") return null;
  return (
    <WaitingLine
      name={v.responsible.name}
      todo={returned ? t.cards.waitFix : t.cards.waitWrite}
    />
  );
}
