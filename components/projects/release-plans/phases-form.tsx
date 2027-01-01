"use client";

import { IconPlus, IconXmark } from "nucleo-sharp-essential";

import { useDraftItems } from "@/components/projects/release-plans/use-draft-items";
import { PageSection } from "@/components/shell/page-section";
import { Button } from "@/components/ui/button";
import { Rows } from "@/components/ui/rows";
import { SavedInput } from "@/components/ui/saved-input";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import {
  MAX_PHASES,
  type TitlePlanPhase,
} from "@/lib/projects/title-plan/model";

const t = titleReleasePlans;
const p = t.forms.phases;

/** « Phases de campagne » in place: numbered as the document does, each
 * with its name and its text. */
export function PhasesForm() {
  const phases = useDraftItems<TitlePlanPhase>({
    read: (config) => config.phases ?? [],
    patch: (items) => ({ phases: items }),
    blank: (id) => ({ id, name: "", text: "" }),
    named: (item) => item.name.trim() !== "",
    missing: p.nameRequired,
  });
  return (
    <PageSection id="plan-phases" title={t.sections.phases.title}>
      <div className="flex flex-col gap-3">
        {phases.items.length > 0 && (
          <Rows>
            {phases.items.map((item, i) => (
              <li
                key={item.id}
                className="grid grid-cols-[1.25rem_minmax(0,1fr)_2.5rem] gap-x-2 gap-y-2 px-5 py-4"
              >
                <span
                  aria-hidden
                  className="pt-2.5 text-[color:var(--text-secondary)] tabular-nums"
                >
                  {i + 1}
                </span>
                <SavedInput
                  id={`plan-phase-${item.id}`}
                  label={p.nameLabel(i + 1)}
                  value={item.name}
                  maxLength={60}
                  placeholder={i === 0 ? p.namePlaceholder : p.nextPlaceholder}
                  autoFocus={phases.isNew(item.id)}
                  missing={
                    item.text && !item.name.trim() ? p.nameRequired : undefined
                  }
                  doneMessage={t.forms.saved}
                  onSave={(name) => phases.put(item, { name })}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-lg"
                  aria-label={p.remove(i + 1)}
                  onClick={() => phases.remove(item.id)}
                >
                  <IconXmark aria-hidden />
                </Button>
                <div className="col-start-2">
                  <SavedTextArea
                    id={`plan-phase-text-${item.id}`}
                    label={p.text(i + 1)}
                    value={item.text}
                    maxLength={600}
                    rows={1}
                    placeholder={p.textPlaceholder}
                    doneMessage={t.forms.saved}
                    onSave={(text) => phases.put(item, { text })}
                  />
                </div>
              </li>
            ))}
          </Rows>
        )}
        {phases.items.length < MAX_PHASES && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={phases.add}
          >
            <IconPlus aria-hidden />
            {p.add}
          </Button>
        )}
      </div>
    </PageSection>
  );
}
