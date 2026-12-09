import { EngineerThreadSection } from "@/components/master-workflow/engineer-thread-section";
import type { StepTodo } from "@/components/shell/journey/step-todos";
import { invoices } from "@/lib/i18n/fr/invoices";
import { masterRound } from "@/lib/i18n/fr/master-round";
import type { TeamEngineerMessage } from "@/lib/master-workflow/engineer-thread";
import type { RoundStepView } from "@/lib/master-workflow/round-step";
import { formatShortDay } from "@/lib/utils/day";

import { ClosedPackage } from "./closed-package";
import { RateBlock } from "./rate-block";
import { SendLinkTodo } from "./send-link-todo";

const fr = { invoices, masterRound };

/**
 * The owner's gestures at the head of the Mixage or the Mastering, in the
 * order they matter (audit Master du 04/12/2026, M-B1): a closed package
 * first (nothing moves without it), the link to send herself when PDS OS
 * could not e-mail it, the engineer's question, then a rate to accept.
 * The flags say which of them the step's body must not repeat.
 */
export function roundTodos(
  round: RoundStepView,
  messages: TeamEngineerMessage[],
  engineer: string,
): { todos: StepTodo[]; closed: boolean; answer: boolean; proposed: boolean } {
  const link = round.link;
  const owner = round.view.canEdit;
  const stage = round.stage;
  const projectId = round.view.projectId;
  const withdrawn = Boolean(link?.revokedAt && link.revokeReason);
  // A finished round has nothing left to send: its closed link is no gesture.
  const closed =
    owner &&
    !round.finished &&
    link !== null &&
    (withdrawn || link.daysLeft < 0);
  // Sent without an e-mail (no address in the Réseau): the link is the
  // owner's to send, before anything is awaited of the engineer.
  const pageLink = round.page?.link ?? null;
  const unsent =
    owner &&
    !closed &&
    link !== null &&
    !link.continued &&
    !(pageLink?.sentAt ?? link.linkSentAt) &&
    pageLink?.path
      ? { linkId: pageLink.id, path: pageLink.path }
      : null;
  const answer =
    owner && messages.some((m) => m.stage === stage && m.status === "open");
  const proposed =
    owner &&
    round.canSeeBudget &&
    !round.inHouse &&
    round.rates.some((r) => r.status === "proposed");
  const todos: StepTodo[] = [
    ...(closed && link
      ? [
          {
            key: "closed",
            node: (
              <ClosedPackage
                projectId={projectId}
                stage={stage}
                title={
                  withdrawn
                    ? fr.masterRound.closed.withdrawnTitle(
                        engineer,
                        formatShortDay(link.revokedAt!),
                      )
                    : fr.masterRound.closed.expiredTitle(
                        engineer,
                        formatShortDay(link.expiresAt),
                      )
                }
                line={
                  withdrawn
                    ? fr.masterRound.closed.withdrawnLine(link.revokeReason!)
                    : fr.masterRound.closed.expiredLine
                }
              />
            ),
          },
        ]
      : []),
    ...(unsent && link
      ? [
          {
            key: "send-link",
            node: (
              <SendLinkTodo
                projectId={projectId}
                stage={stage}
                engineer={engineer}
                transmissionId={link.id}
                linkId={unsent.linkId}
                path={unsent.path}
              />
            ),
          },
        ]
      : []),
    ...(answer
      ? [
          {
            key: "answer",
            bare: true,
            node: (
              <EngineerThreadSection
                view={round.view}
                messages={messages}
                isDirection={round.isDirection}
                direction={round.direction ?? fr.invoices.team.direction}
              />
            ),
          },
        ]
      : []),
    ...(proposed
      ? [
          {
            key: "rate",
            // Its own document card already.
            bare: true,
            node: (
              <RateBlock
                projectId={projectId}
                engineer={engineer}
                rates={round.rates}
                canEdit
                only="proposed"
              />
            ),
          },
        ]
      : []),
  ];
  return { todos, closed, answer, proposed };
}
