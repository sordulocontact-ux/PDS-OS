"use client";

import { usePlanDraft } from "@/components/projects/release-plans/plan-draft";
import { SettingsRow } from "@/components/settings/settings-row";
import { PageSection } from "@/components/shell/page-section";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { Rows } from "@/components/ui/rows";
import { SavedTextArea } from "@/components/ui/saved-text-area";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import {
  TITLE_PLAN_PRIORITIES,
  type TitlePlanPriority,
} from "@/lib/projects/title-plan/model";

const t = titleReleasePlans;
const i = t.sections.intent;

/** « Intention » in place: what the Stratégie validated fills each text
 * until the plan says else (a text put back to it, or emptied, follows the
 * Stratégie again); the priority stays internal. */
export function IntentForm() {
  const { plan, config, write, run } = usePlanDraft();
  return (
    <PageSection id="plan-intent" title={i.title}>
      <Rows>
        {(["objective", "audience", "message"] as const).map((key) => {
          const strategy = plan.strategy[key] ?? "";
          const own = config[key];
          return (
            <SettingsRow
              key={key}
              label={i[key]}
              htmlFor={`plan-${key}`}
              stack
              hint={
                !own && strategy ? (
                  <FactSourceHint label={i.fromStrategy} />
                ) : undefined
              }
            >
              <SavedTextArea
                id={`plan-${key}`}
                label={i[key]}
                value={own || strategy}
                maxLength={1000}
                rows={2}
                doneMessage={t.forms.saved}
                onSave={(text) =>
                  write(() => ({ [key]: text === strategy.trim() ? "" : text }))
                }
              />
            </SettingsRow>
          );
        })}
        <SettingsRow label={i.priority} description={i.notShared}>
          <SegmentedControl<TitlePlanPriority>
            aria-label={i.priority}
            value={config.priority ?? null}
            deselectable
            onChange={(priority) => run(() => ({ priority: priority ?? null }))}
            options={TITLE_PLAN_PRIORITIES.map((value) => ({
              value,
              label: t.priorities[value],
            }))}
          />
        </SettingsRow>
      </Rows>
    </PageSection>
  );
}
