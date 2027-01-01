"use client";

import { SettingsRow } from "@/components/settings/settings-row";
import { Label } from "@/components/ui/label";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { saveBriefFact } from "@/lib/master-workflow/brief-fact-actions";

import type { BriefFactsProps } from "./brief-facts";

const fr = { masterBrief };

const t = fr.masterBrief;

const FIELDS = ["references", "constraints", "message"] as const;

/**
 * « Notes pour les ingénieurs »: the references, the constraints and the
 * message — three fields in the base — as three text zones, always there,
 * under the row's words, each saved when it is left. Nothing is required,
 * nothing says « facultatif » (CLAUDE.md « Formulaires »).
 */
export function BriefSheetNotes({ facts }: { facts: BriefFactsProps }) {
  const { brief, canEdit, projectId } = facts;
  return (
    <SettingsRow label={t.sheet.notes} description={t.rows.notesHelp} stack>
      <div className="flex flex-col gap-4">
        {FIELDS.filter((field) => canEdit || brief[field]).map((field) => (
          <div key={field} className="flex flex-col gap-1.5">
            <Label htmlFor={`brief-notes-${field}`}>{t.fields[field]}</Label>
            <SavedTextArea
              id={`brief-notes-${field}`}
              doneMessage={t.changed}
              label={t.fields[field]}
              value={brief[field] ?? ""}
              readOnly={!canEdit}
              onSave={(text) =>
                saveBriefFact(projectId, { [field]: text || null })
              }
            />
          </div>
        ))}
      </div>
    </SettingsRow>
  );
}
