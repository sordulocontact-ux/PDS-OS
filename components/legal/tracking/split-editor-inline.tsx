"use client";

import { useState } from "react";

import { SplitEditor } from "@/components/legal/splits/split-editor";
import { StepSection } from "@/components/shell/journey/step-section";
import { Button } from "@/components/ui/button";
import type { PublishingHint } from "@/lib/legal/splits/draft";
import type { SplitLine } from "@/lib/legal/splits/queries";

/** The split editor inside the plan's panel (no modal over the panel):
 * open at once when nothing is written yet, behind a button otherwise.
 * `heading`: the split read (`children`) is the section « Répartition »,
 * its button at the right of the title (Sacha, 21/12/2026); opened, the
 * editor takes the section's place. */
export function SplitEditorInline({
  projectId,
  masterId,
  title,
  initial,
  hints,
  version,
  startOpen,
  label,
  primary = false,
  heading,
  description,
  children,
}: {
  projectId: string;
  masterId: string;
  title: string;
  initial: SplitLine[];
  hints: Record<string, PublishingHint>;
  // The version a new one follows (why it changes is asked), else null.
  version: number | null;
  startOpen: boolean;
  label: string;
  // The gesture that presses (a disputed split: « Modifier la répartition »).
  primary?: boolean;
  heading?: string;
  // One sentence under the title (which version, why).
  description?: string;
  // What the section shows while the editor is closed.
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(startOpen);
  if (!open) {
    const button = (
      <Button
        variant={primary ? "default" : "outline"}
        className={heading ? "ml-auto" : "self-start"}
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
    );
    return heading ? (
      <StepSection title={heading} description={description} aside={button}>
        {children}
      </StepSection>
    ) : (
      button
    );
  }
  // Across its row when opened beside « Envoyer pour confirmation ».
  return (
    <div data-split-editing className="w-full basis-full">
      <SplitEditor
        projectId={projectId}
        masterId={masterId}
        title={title}
        initial={initial}
        hints={hints}
        version={version}
        onDone={() => {
          setOpen(false);
        }}
        onCancel={startOpen ? undefined : () => setOpen(false)}
      />
    </div>
  );
}
