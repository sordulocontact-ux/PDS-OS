import { CallActionList } from "@/components/calls/call-action-list";
import { EmptyNote } from "@/components/shell/empty-state";
import { PageSection } from "@/components/shell/page-section";
import { MeetingLineRow } from "@/components/calls/meeting/meeting-line";
import { MarkedText } from "@/components/ui/marked-text";
import type { MeetingLine } from "@/lib/calls/meeting/types";
import type { CallOutcomes as Outcomes } from "@/lib/calls/outcomes";
import { calls } from "@/lib/i18n/fr/calls";

const fr = { calls };

/**
 * « Décisions et actions » of a call: what it decided, read as it was said,
 * and the actions it left, each becoming a task in its window
 * (CallActionList). « Créer les tâches » of « Maintenant » leads here. A
 * decision PO filed in the meeting's report (same report item id) reads as
 * its line there: its sentence and what became of it in the step.
 */
export function CallOutcomes({
  outcomes,
  lines,
  members,
  projectId,
  projects,
  deliverableId = null,
}: {
  outcomes: Outcomes;
  // The meeting's lines by report item id (its states), when it has some.
  lines?: ReadonlyMap<string, MeetingLine>;
  members: { personId: string; name: string }[];
  // The call's project, or null for an internal meeting.
  projectId: string | null;
  // Where a task may go: the call's project when the viewer owns it, else
  // (meeting) the launched projects they own. Empty: read only.
  projects: { id: string; title: string }[];
  // The deliverable a creative exchange is about: its tasks point to it.
  deliverableId?: string | null;
}) {
  const t = fr.calls.outcomes;
  return (
    <PageSection id="call-outcomes" title={t.title} card>
      <div className="grid gap-6">
        <section aria-labelledby="call-decisions" className="grid gap-3">
          <h3 id="call-decisions" className="text-sm font-medium">
            {t.decisionsTitle}
          </h3>
          {outcomes.decisions.length === 0 ? (
            <EmptyNote>{t.decisionsEmpty}</EmptyNote>
          ) : (
            // As the meeting's lines (hairlines between them), else spaced.
            <ul className={lines?.size ? "flex flex-col" : "grid gap-3"}>
              {outcomes.decisions.map((decision) => {
                const line = lines?.get(decision.id);
                if (line)
                  return (
                    <MeetingLineRow
                      key={decision.id}
                      line={line}
                      kind={false}
                    />
                  );
                return (
                  <li key={decision.id} className="grid gap-0.5 text-sm">
                    <span>
                      <MarkedText text={decision.what} />
                      {decision.who && (
                        <span className="text-muted-foreground">
                          {" "}
                          — {decision.who}
                        </span>
                      )}
                    </span>
                    {decision.why && (
                      <span className="text-muted-foreground">
                        {t.because(decision.why)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        <section aria-labelledby="call-actions" className="grid gap-3">
          <h3 id="call-actions" className="scroll-mt-24 text-sm font-medium">
            {t.actionsTitle}
          </h3>
          {outcomes.actions.length === 0 ? (
            <EmptyNote>{t.actionsEmpty}</EmptyNote>
          ) : (
            <CallActionList
              actions={outcomes.actions}
              members={members}
              projectId={projectId}
              projects={projects}
              deliverableId={deliverableId}
            />
          )}
        </section>
      </div>
    </PageSection>
  );
}
