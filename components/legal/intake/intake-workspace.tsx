"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconCheck } from "nucleo-sharp-essential";
import { useRef, useState } from "react";

import { IntakeAnswers } from "@/components/legal/intake/intake-answers";
import {
  LEGAL_ANSWER_FIELD,
  QuestionCard,
} from "@/components/legal/intake/question-card";
import { RuleCard } from "@/components/legal/intake/rule-card";
import { EmptyState } from "@/components/shell/empty-state";
import { Button } from "@/components/ui/button";
import { Fold } from "@/components/ui/fold";
import { StepFrieze } from "@/components/ui/step-frieze";
import { routes } from "@/lib/auth/redirects";
import { legal } from "@/lib/i18n/fr/legal";
import { answerKey } from "@/lib/legal/intake/questions";
import {
  intakeItems,
  themeProgress,
  type IntakeItem,
} from "@/lib/legal/intake/themes";
import type {
  IntakeQuestion,
  NotAskedQuestion,
} from "@/lib/legal/intake/types";
import type { ProjectRules } from "@/lib/legal/sacem-titles";

const fr = { legal };

const keyOf = (q: IntakeQuestion) => answerKey(q.key, q.masterId);

/**
 * The Cadrage juridique's conversation (PDS MIC 3, 04): one active question,
 * and above it a compact progression in four themes (Participants et crédits
 * → Contrats → Édition / SACEM → Contrôle final), which group the questions
 * without being steps of the journey. The project's common choices (the
 * agreement by default with a guest artist and a beatmaker, « Dépôt SACEM
 * géré hors PDS ») are asked once, in their theme; a question asked for each
 * title can take the same answer for the others, so only the exceptions are
 * answered title by title. PO's box opens on the first open item (in the
 * order the code decided), or on the one opened from a row of the answers
 * or with its arrows — an answered one comes back with its answer to edit.
 * Once none is left, the Confirmation opens (Sacha, 05/11/2026).
 */
export function IntakeWorkspace({
  projectId,
  questions,
  notAsked,
  rules,
  initialQuestion,
}: {
  projectId: string;
  questions: IntakeQuestion[];
  notAsked: NotAskedQuestion[];
  rules: ProjectRules;
  // `?question=<key>:<title|project>` (from the Confirmation): that question
  // opens first.
  initialQuestion: string | null;
}) {
  const t = fr.legal.intake;
  const all = intakeItems(questions, rules);
  // Only the questions are counted and shown in the frieze; the project's
  // common choices come apart, after them, never in « 1 sur N ».
  const items = all.filter(
    (i): i is Extract<IntakeItem, { kind: "question" }> =>
      i.kind === "question",
  );
  const ruleItems = all.filter(
    (i): i is Extract<IntakeItem, { kind: "rule" }> => i.kind === "rule",
  );
  const [opened, setOpened] = useState<string | null>(
    initialQuestion && all.some((i) => i.key === initialQuestion)
      ? initialQuestion
      : null,
  );
  const active =
    (opened ? all.find((i) => i.key === opened) : undefined) ??
    items.find((i) => !i.answered);
  const box = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const confirmationHref = routes.projectLegalStep(projectId, "confirmation");
  // Saved: the last open item answered (or an edit while none is open) →
  // the dossier to confirm; else the next open item.
  const saved = (item: IntakeItem) => {
    setOpened(null);
    if (
      item.kind === "question" &&
      items.every((other) => other.answered || other.key === item.key)
    )
      router.push(confirmationHref);
  };
  const index = active ? items.findIndex((i) => i.key === active.key) : -1;
  const count = index >= 0;
  const go = (i: number) => {
    const item = items[i];
    return item ? () => setOpened(item.key) : null;
  };
  const nav =
    count && items.length > 1
      ? {
          position: index + 1,
          total: items.length,
          previous: go(index - 1),
          next: go(index + 1),
        }
      : undefined;
  // From a row, below the box: back up to it, the field ready to type.
  const openFromRow = (q: IntakeQuestion) => {
    setOpened(keyOf(q));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    box.current?.scrollIntoView({
      block: "start",
      behavior: reduce.matches ? "auto" : "smooth",
    });
    requestAnimationFrame(() =>
      document
        .getElementById(LEGAL_ANSWER_FIELD)
        ?.focus({ preventScroll: true }),
    );
  };

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {items.length > 0 && (
        <StepFrieze
          label={t.themesLabel}
          doneLabel={t.themeDone}
          steps={themeProgress(items, active).map((p) => ({
            key: p.theme,
            label: t.themes[p.theme],
            state: p.state,
            date: p.total > 0 ? t.themeCount(p.answered, p.total) : null,
          }))}
        />
      )}
      <div ref={box} className="scroll-mt-6">
        {active?.kind === "question" ? (
          <QuestionCard
            // A fresh card per question: its answer and review start anew.
            key={active.key}
            projectId={projectId}
            question={active.question}
            position={index + 1}
            total={items.length}
            nav={nav}
            correcting={active.answered}
            // The same question still open on the other titles.
            siblings={questions.filter(
              (q) =>
                q.key === active.question.key &&
                q.masterId !== active.question.masterId &&
                q.masterId !== null &&
                !q.answered,
            )}
            onSaved={() => saved(active)}
          />
        ) : active?.kind === "rule" ? (
          <RuleCard
            key={active.key}
            projectId={projectId}
            rule={active.rule}
            rules={rules}
            onSaved={() => saved(active)}
          />
        ) : (
          // Every question answered: the next step, never a dead end.
          <EmptyState
            icon={IconCheck}
            title={questions.length === 0 ? t.nothingToAsk.title : t.done.title}
            body={questions.length === 0 ? t.nothingToAsk.body : t.done.body}
            action={
              <Button
                nativeButton={false}
                render={<Link href={confirmationHref} />}
              >
                {t.done.action}
              </Button>
            }
          />
        )}
      </div>
      {/* Every answer, folded (PDS MIC 3, 04: no list of lines « À
          répondre » under the question), in the themes' order. */}
      {(questions.length > 0 || notAsked.length > 0) && (
        <Fold
          summary={`${t.answers} · ${t.answersOf(
            questions.filter((q) => q.answered).length,
            questions.length,
          )}`}
        >
          <div className="pt-3">
            <IntakeAnswers
              questions={items.flatMap((i) =>
                i.kind === "question" ? [i.question] : [],
              )}
              notAsked={notAsked}
              activeKey={active?.kind === "question" ? active.key : null}
              keyOf={keyOf}
              onOpen={openFromRow}
              heading={false}
            />
          </div>
        </Fold>
      )}
      {/* The project's common choices, apart from the counted questions. */}
      <div className="flex flex-wrap gap-2">
        {ruleItems.map((item) =>
          item.kind === "rule" ? (
            <Button
              key={item.key}
              type="button"
              variant="outline"
              onClick={() => {
                setOpened(item.key);
                box.current?.scrollIntoView({ block: "start" });
              }}
            >
              {t.rules[item.rule]}
            </Button>
          ) : null,
        )}
      </div>
    </div>
  );
}
