"use client";

import { SheetBlock } from "@/components/ui/record-sheet";
import { FactRow, FactRows } from "@/components/ui/fact-row";
import { SideSheet } from "@/components/ui/side-sheet";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { saveBriefTitleFact } from "@/lib/master-workflow/brief-title-actions";
import {
  BRIEF_DIRECTION_FIELDS,
  type BriefDirection,
  type BriefTitle,
} from "@/lib/master-workflow/brief-types";

const fr = { masterBrief };

/**
 * A title of a collective's Brief, opened from its line (PDS MIC 3, 04):
 * its artistic direction, field by field — its own when it has one, else
 * the common one, said « Comme tous les titres ». « Modifier » writes this
 * title's only; emptied, the title follows the common one again. ↑ ↓ go to
 * the title before or after.
 */
export function BriefTitleSheet({
  projectId,
  titles,
  index,
  common,
  canEdit,
  onMove,
  onClose,
}: {
  projectId: string;
  titles: BriefTitle[];
  index: number;
  common: BriefDirection;
  canEdit: boolean;
  onMove: (to: number) => void;
  onClose: () => void;
}) {
  const t = fr.masterBrief;
  const title = titles[index];
  return (
    <SideSheet
      open
      onClose={onClose}
      title={title.label}
      index={index}
      total={titles.length}
      onMove={onMove}
    >
      <SheetBlock title={t.sections.direction}>
        <FactRows>
          {BRIEF_DIRECTION_FIELDS.map((field) => {
            const own = title.own[field];
            return (
              <FactRow
                // Another title: its own rows, nothing left open.
                key={`${title.masterId}-${field}`}
                openOnRow
                label={t.fields[field]}
                value={
                  own ??
                  (common[field] && (
                    // The common one, followed: read in grey.
                    <span className="text-[color:var(--text-secondary)]">
                      {common[field]}
                    </span>
                  ))
                }
                source={
                  own === null && common[field] ? t.titles.sameAsAll : null
                }
                edit={
                  canEdit
                    ? {
                        value: own ?? "",
                        optional: true,
                        done: t.changed,
                        onSave: (value: string) =>
                          saveBriefTitleFact(
                            projectId,
                            title.masterId,
                            field,
                            value,
                          ),
                      }
                    : null
                }
              />
            );
          })}
        </FactRows>
      </SheetBlock>
    </SideSheet>
  );
}
