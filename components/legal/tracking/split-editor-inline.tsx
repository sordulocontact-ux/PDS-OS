"use client";

import { useState } from "react";

import { SplitEditor } from "@/components/legal/splits/split-editor";
import { Button } from "@/components/ui/button";
import type { PublishingHint } from "@/lib/legal/splits/draft";
import type { SplitLine } from "@/lib/legal/splits/queries";

/** The split editor inside the plan's panel (no modal over the panel):
 * open at once when nothing is written yet, behind a button otherwise. */
export function SplitEditorInline({
  projectId,
  masterId,
  initial,
  hints,
  instrumental,
  version,
  startOpen,
  label,
}: {
  projectId: string;
  masterId: string;
  initial: SplitLine[];
  hints: Record<string, PublishingHint>;
  instrumental: boolean;
  // The version a new one follows (why it changes is asked), else null.
  version: number | null;
  startOpen: boolean;
  label: string;
}) {
  const [open, setOpen] = useState(startOpen);
  if (!open)
    return (
      <Button
        variant="outline"
        className="self-start"
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
    );
  return (
    <SplitEditor
      projectId={projectId}
      masterId={masterId}
      initial={initial}
      hints={hints}
      instrumental={instrumental}
      version={version}
      onDone={() => {
        setOpen(false);
      }}
      onCancel={() => setOpen(false)}
    />
  );
}
