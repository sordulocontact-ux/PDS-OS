// The summary sent to the participants, drafted by code (never by the
// model, rule 6): what was confirmed in the step, without quotes, without
// what was discarded or is still to confirm, without the internal budget.
// Client-safe.

import { shortDay } from "@/lib/calls/prep/dates";
import type { MeetingData, MeetingLine } from "@/lib/calls/meeting/types";
import { meeting } from "@/lib/i18n/fr/meeting";
import { withoutMarkdownMarks } from "@/lib/utils/markdown-marks";

const fr = { meeting };

// An e-mail is plain text: the model's « **gras** » never goes out as stars.
const settledText = (line: MeetingLine) =>
  withoutMarkdownMarks(line.became ?? line.text);
const kept = (line: MeetingLine) =>
  (line.state.kind === "confirmed" || line.state.kind === "corrected") &&
  !line.internal;

/**
 * The exchange said something the summary can give: at least one line of
 * its report, settled and kept (Sacha 04/12/2026: « dans le mail c'est écrit
 * qu'on donne les choses enregistrées mais c'était vide » — a mail never
 * announces what it does not have). `lines` are the report's own, before a
 * module adds what follows (« Le Brief part en validation »): without one,
 * no summary is offered at all.
 */
export const summaryHasContent = (lines: MeetingLine[]) => lines.some(kept);

/** « Bonjour à tous, … Décisions : — … / À confirmer : … / Prochaines étapes : … ». */
export function summaryDraft(
  meeting: MeetingData,
  signature: string | null,
): string {
  const t = fr.meeting.summary.draft;
  const lines = meeting.lines.filter(kept);
  const of = (kind: MeetingLine["kind"]) =>
    lines.filter((l) => l.kind === kind);
  const topicLine = (l: MeetingLine) =>
    t.line(l.topic ? t.topicLine(l.topic, settledText(l)) : settledText(l));
  const parts = [
    // Lines without a nature (a module's own) read as decisions.
    [t.decisions, [...of("decision"), ...of(null)].map(topicLine)],
    [t.toConfirm, of("hypothesis").map(topicLine)],
    [
      t.next,
      of("action").map((l) =>
        t.line(t.actionLine(settledText(l), l.who, l.due)),
      ),
    ],
  ] as const;
  const filled = parts.filter(([, list]) => list.length > 0);
  const body = filled
    .map(([title, list]) => `${title}\n${list.join("\n")}`)
    .join("\n\n");
  // The opening announces only what follows: what was retained when there
  // is some, else what comes next, else nothing.
  const said = filled.some(([title]) => title !== t.next);
  const announce = said ? t.retained : filled.length ? t.nextOnly : null;
  return [
    t.hello,
    t.thanks(meeting.noun, shortDay(meeting.occurredAt), announce),
    body,
    signature ?? "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** Everything said in the meeting was settled: the summary can go. */
export const meetingSettled = (meeting: MeetingData) =>
  meeting.lines.length > 0 &&
  meeting.lines.every((l) => l.state.kind !== "pending");
