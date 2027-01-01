"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { SettingsRow } from "@/components/settings/settings-row";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { saveBriefTitleFact } from "@/lib/master-workflow/brief-title-actions";
import {
  BRIEF_DIRECTION_FIELDS,
  hasOwnDirection,
  type BriefTitle,
} from "@/lib/master-workflow/brief-types";

import type { BriefFactsProps } from "./brief-facts";

const fr = { masterBrief };

const t = fr.masterBrief;

type Mode = "common" | "each";

/**
 * « Une direction par titre ? » of a collective with several titles (PDS MIC
 * 3, 04): the same direction for all (the default), or a text zone for each
 * title. Back to « La même pour tous » clears every field the titles had of
 * their own, as clearing a title's sheet did. Titles that already have their
 * own direction open on « Une par titre ».
 */
export function BriefSheetTitles({
  facts,
  titles,
}: {
  facts: BriefFactsProps;
  titles: BriefTitle[];
}) {
  const { canEdit, projectId } = facts;
  const owning = titles.some((x) => hasOwnDirection(x.own));
  const [chosen, setChosen] = useState<Mode>(owning ? "each" : "common");
  // Titles with a direction of their own keep the zones in sight.
  const mode: Mode = owning ? "each" : chosen;
  const { pending, error, run } = useWriteSubmit(undefined, t.changed);
  const choose = (next: Mode | null) => {
    if (!next || next === mode) return;
    setChosen(next);
    if (next === "each" || !owning) return;
    run(async () => {
      for (const title of titles)
        for (const field of BRIEF_DIRECTION_FIELDS) {
          if (title.own[field] === null) continue;
          const result = await saveBriefTitleFact(
            projectId,
            title.masterId,
            field,
            "",
          );
          if (!result.ok) return result;
        }
      return { ok: true as const };
    });
  };
  return (
    <>
      <SettingsRow label={t.rows.perTitle} description={t.rows.perTitleHelp}>
        <div className="flex flex-col items-end gap-2">
          {canEdit ? (
            <SegmentedControl<Mode>
              aria-label={t.rows.perTitle}
              value={mode}
              onChange={choose}
              options={[
                { value: "common", label: t.rows.perTitleOptions.common },
                { value: "each", label: t.rows.perTitleOptions.each },
              ]}
              className={pending ? "pointer-events-none opacity-60" : undefined}
            />
          ) : (
            <span className="text-sm">{t.rows.perTitleOptions[mode]}</span>
          )}
          <FormMessage kind="error">{error}</FormMessage>
        </div>
      </SettingsRow>
      {mode === "each" &&
        titles.map((title) => (
          <SettingsRow
            key={title.masterId}
            label={title.label}
            htmlFor={`brief-direction-${title.masterId}`}
            description={t.rows.titleHelp}
            stack
          >
            <SavedTextArea
              id={`brief-direction-${title.masterId}`}
              doneMessage={t.changed}
              label={t.rows.titleField(title.label)}
              value={title.own.direction ?? ""}
              placeholder={t.rows.titlePlaceholder(title.label)}
              readOnly={!canEdit}
              onSave={(text) =>
                saveBriefTitleFact(projectId, title.masterId, "direction", text)
              }
            />
          </SettingsRow>
        ))}
    </>
  );
}
