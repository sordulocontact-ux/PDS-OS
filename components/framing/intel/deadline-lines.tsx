"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useNextQuestion } from "@/components/framing/dimensions/use-next-question";
import { sourceLabel } from "@/components/framing/guide/source-quote";
import {
  DeadlineEditor,
  type Deadline,
} from "@/components/framing/intel/deadline-line";
import { useFramingAction } from "@/components/framing/use-framing-action";
import { Button } from "@/components/ui/button";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { confirmQuestion } from "@/lib/framing/actions/questions";
import { deadlineName, deadlineWhenText } from "@/lib/framing/deadline-when";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import { framingJourney } from "@/lib/i18n/fr/framing-journey";
import { cn } from "@/lib/utils";

const fr = { framingIntel, framingJourney };

/**
 * « Échéances imposées » (dimension Temporalité). At rest a line of text
 * each, its name and when, the words it was heard in behind the ⓘ (Sacha,
 * 03/12/2026: no sentence as a name, no « Alimente », no pastille repeated
 * on every line); a click opens it in place (DeadlineEditor), one at a
 * time. The question already says they are to check.
 */
export function DeadlineLines({
  deadlines,
  projectId,
  editable,
  nextHref,
}: {
  deadlines: Deadline[];
  projectId: string;
  editable: boolean;
  nextHref: string;
}) {
  const t = fr.framingIntel.guide.deadlines;
  const router = useRouter();
  const goNext = useNextQuestion(nextHref, "deadlines");
  const { pending, run } = useFramingAction();
  // The open line's id, "new" for one being added.
  const [open, setOpen] = useState<string | null>(null);
  const proposed = deadlines.some((d) => d.review_status === "proposed");
  const close = () => setOpen(null);

  return (
    <div className="flex flex-col gap-4">
      {(deadlines.length > 0 || open === "new") && (
        <ul className="-mx-3 flex flex-col gap-0.5">
          {deadlines.map((d) => (
            <li key={d.id}>
              {open === d.id ? (
                <DeadlineEditor
                  projectId={projectId}
                  deadline={d}
                  onDone={close}
                />
              ) : (
                <DeadlineRow
                  deadline={d}
                  editable={editable}
                  onOpen={() => setOpen(d.id)}
                />
              )}
            </li>
          ))}
          {open === "new" && (
            <li>
              <DeadlineEditor
                projectId={projectId}
                deadline={null}
                onDone={close}
              />
            </li>
          )}
        </ul>
      )}
      {editable && (
        <div className="flex flex-wrap gap-2">
          {deadlines.length > 0 && (
            <Button
              size="lg"
              disabled={pending}
              onClick={() =>
                proposed
                  ? run(
                      () => confirmQuestion(projectId, "deadlines"),
                      () =>
                        goNext(fr.framingJourney.dimensions.gesture.confirmed),
                    )
                  : router.push(nextHref)
              }
            >
              {proposed
                ? fr.framingIntel.guide.confirm
                : fr.framingIntel.guide.next}
            </Button>
          )}
          <Button
            size="lg"
            variant={deadlines.length > 0 ? "outline" : "default"}
            disabled={pending}
            onClick={() => setOpen("new")}
          >
            {t.add}
          </Button>
        </div>
      )}
    </div>
  );
}

/** A deadline at rest: « Tournage   Avant le ven. 08/01/2027 · ferme  ⓘ ». */
function DeadlineRow({
  deadline: d,
  editable,
  onOpen,
}: {
  deadline: Deadline;
  editable: boolean;
  onOpen: () => void;
}) {
  const name = deadlineName(d);
  const source = d.provenance
    ? fr.framingIntel.guide.lineSource(
        sourceLabel(d.provenance),
        d.provenance.quote,
      )
    : null;
  const body = (
    <>
      <span className="font-medium">{name}</span>
      <span className="text-[color:var(--text-secondary)]">
        {deadlineWhenText(d)}
      </span>
    </>
  );
  const row =
    "grid w-full gap-x-4 gap-y-0.5 rounded-[var(--radius-md)] px-3 py-2.5 text-left sm:grid-cols-[minmax(0,1fr)_auto]";
  return (
    <div className="relative">
      {editable ? (
        <button
          type="button"
          onClick={onOpen}
          className={cn(
            row,
            source && "pr-10",
            "transition-[background-color] duration-[var(--duration-fast)] outline-none hover:bg-[var(--control-bg-hover)] focus-visible:bg-[var(--control-bg-hover)]",
          )}
        >
          {body}
        </button>
      ) : (
        <div className={cn(row, source && "pr-10")}>{body}</div>
      )}
      {source && (
        <span className="absolute top-2 right-2">
          <FactSourceHint label={source} />
        </span>
      )}
    </div>
  );
}
