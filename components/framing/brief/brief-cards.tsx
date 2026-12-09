"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { Fragment, useState } from "react";

import { BriefDeadlines } from "@/components/framing/brief/brief-deadlines";
import { Button } from "@/components/ui/button";
import { FactCard, FactCards } from "@/components/ui/fact-card";
import type {
  BriefField,
  BriefFieldKey,
  BriefModel,
  BriefSection,
} from "@/lib/framing/brief-form";
import type { PlancheDeadline } from "@/lib/framing/deadline-planche";

import { BriefCard, opensEditor } from "./brief-card";

/**
 * THE presentation of the Brief de cadrage (Sacha 04/12/2026: « en planche
 * comme le marketing, là c'est rédigé alors que je ne le voulais pas »): the
 * Brief de sortie's Planche — one card per fact with its icon, a dashed
 * place for what is still to write, an optional line left empty behind
 * « + », the deadlines on the axis of the days. It only reads the model
 * (lib/framing/brief-form.ts); another presentation replaces this file,
 * nothing else (docs/ARCHITECTURE.md § 6).
 *
 * `deadlines`: for a version read as a document while it is still the live
 * one (sent, validated: frozen), its deadlines and release day to place on
 * the Planche; without, a version reads its deadlines as sent, in a card.
 * The author's form takes them from the model.
 */
export function BriefCards({
  model,
  projectId,
  editable,
  showErrors = false,
  openKey,
  onOpen,
  tool,
  deadlines,
  sectionWrap,
}: {
  model: BriefModel;
  projectId: string;
  editable: boolean;
  // A send was tried: what is missing is red, with its reason.
  showErrors?: boolean;
  openKey: BriefFieldKey | null;
  onOpen: (key: BriefFieldKey | null) => void;
  // Beside the first section's title (« Dicter ou coller »).
  tool?: React.ReactNode;
  deadlines?: { items: PlancheDeadline[]; release: string | null } | null;
  // How a section is framed when read as a document (DocumentSection).
  sectionWrap?: (
    section: BriefSection,
    body: React.ReactNode,
  ) => React.ReactNode;
}) {
  // « + Échéances » shows the Planche before any deadline is written.
  const [boardShown, setBoardShown] = useState(false);
  const release = model.sections
    .flatMap((s) => s.fields)
    .find((f) => f.key === "target_date" && f.editor.kind === "date")
    ?.editor as { kind: "date"; value: string | null } | undefined;
  const releaseDay = release?.value ?? deadlines?.release ?? null;

  // An optional line left empty waits behind « + » (its author) or is not
  // shown (who reads); a required one is a dashed place.
  const waiting = (f: BriefField) =>
    f.value === null && !f.required && openKey !== f.key;

  const deadlinesOf = (f: BriefField) => {
    const items =
      f.editor.kind === "deadlines"
        ? f.editor.items
        : (deadlines?.items ?? null);
    if (items === null)
      return f.value ? (
        <FactCards>
          <FactCard label={f.label} value={f.value} prose />
        </FactCards>
      ) : null;
    if (items.length === 0 && !(editable && boardShown)) return null;
    return (
      <BriefDeadlines
        projectId={projectId}
        deadlines={items}
        release={releaseDay}
        editable={editable && f.editor.kind === "deadlines"}
      />
    );
  };

  const body = (section: BriefSection) => {
    const deadline = section.fields.find((f) => f.key === "deadlines");
    const cards = section.fields.filter(
      (f) => f.key !== "deadlines" && !waiting(f),
    );
    const more = editable
      ? section.fields.filter((f) =>
          f.key === "deadlines"
            ? f.editor.kind === "deadlines" &&
              f.editor.items.length === 0 &&
              !boardShown
            : waiting(f) && opensEditor(f, editable),
        )
      : [];
    return (
      <div className="flex min-w-0 flex-col gap-4">
        {cards.length > 0 && (
          <FactCards>
            {cards.map((f) => (
              <BriefCard
                key={f.key}
                projectId={projectId}
                field={f}
                editable={editable}
                open={openKey === f.key}
                onOpen={onOpen}
                showError={showErrors}
              />
            ))}
          </FactCards>
        )}
        {deadline && deadlinesOf(deadline)}
        {more.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {more.map((f) => (
              <Button
                key={f.key}
                size="sm"
                variant="outline"
                onClick={() =>
                  f.key === "deadlines" ? setBoardShown(true) : onOpen(f.key)
                }
              >
                <IconPlus aria-hidden data-icon="inline-start" />
                {f.label}
              </Button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-w-0 flex-col gap-8">
      {model.sections.map((section, index) => {
        if (sectionWrap)
          return (
            <Fragment key={section.key}>
              {sectionWrap(section, body(section))}
            </Fragment>
          );
        return (
          <section
            key={section.key}
            aria-labelledby={`brief-section-${section.key}`}
            className="flex min-w-0 flex-col gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id={`brief-section-${section.key}`}
                className="text-[length:var(--type-body-lg)] leading-[var(--type-body-lg-lh)] font-semibold"
              >
                {section.title}
              </h2>
              {index === 0 && tool}
            </div>
            {body(section)}
          </section>
        );
      })}
    </div>
  );
}
