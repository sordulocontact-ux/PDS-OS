// « Reprendre d'un autre titre » (Sacha, 01/01/2027): what a title's plan may
// take from another title of the collective, in code, chosen part by part.
// Never the intention (the Stratégie fills it for every title), nor what is
// the title's own: its listening link, its cover, its dates. Client-safe.

import type { TitlePlanConfig } from "@/lib/projects/title-plan/model";
import { visualKey } from "@/lib/strategy/documents/release-plan-model";

export const PLAN_PARTS = [
  "platforms",
  "placements",
  "phases",
  "actions",
] as const;
export type PlanPart = (typeof PLAN_PARTS)[number];

/** What another title's plan holds, as its copy reads it. */
export type PlanCopySource = {
  titleId: string;
  label: string;
  config: TitlePlanConfig;
};

/** The draft's limit of images (titlePlanConfigSchema.visuals). */
const MAX_VISUALS = 40;

const isSet = (config: TitlePlanConfig, key: string) => {
  const choice = config.actions?.[key];
  const date = config.actionDates?.[key];
  return Boolean(
    (choice &&
      (!choice.include || choice.text.trim() || choice.visuals.length > 0)) ||
    (date && (date.channel || date.account.trim() || date.visual)),
  );
};

/** What a plan holds of a part, in words or keys; `actionKeys`: the actions
 * of the plan that receives (another title's own action is never taken). */
export function partContent(
  config: TitlePlanConfig,
  part: PlanPart,
  actionKeys: string[],
): string[] {
  switch (part) {
    case "platforms":
      return config.platforms ?? [];
    case "placements":
      return (config.placements ?? []).map((p) => p.label);
    case "phases":
      return (config.phases ?? []).map((p) => p.name);
    case "actions":
      return actionKeys.filter((key) => isSet(config, key));
  }
}

/** The other titles whose plan holds something to take. */
export const copySources = (
  sources: PlanCopySource[],
  actionKeys: string[],
): PlanCopySource[] =>
  sources.filter((source) =>
    PLAN_PARTS.some(
      (part) => partContent(source.config, part, actionKeys).length > 0,
    ),
  );

/**
 * The draft's patch that takes `parts` of `source`. Each part replaces its
 * own, except the actions: only those set there are replaced. An image the
 * plan cannot show (the other title's cover) is left out; one dropped in the
 * other plan comes with it. A validation is never copied.
 */
export function copyPatch({
  source,
  target,
  parts,
  actionKeys,
  shown,
  newId,
}: {
  source: TitlePlanConfig;
  target: TitlePlanConfig;
  parts: PlanPart[];
  actionKeys: string[];
  // The images the receiving plan can show, by key.
  shown: ReadonlySet<string>;
  newId: () => string;
}): TitlePlanConfig {
  const patch: TitlePlanConfig = {};
  const visuals = [...(target.visuals ?? [])];
  const brought = new Set(visuals.map(visualKey));
  const image = (key: string | null): string | null => {
    if (!key) return null;
    if (shown.has(key) || brought.has(key)) return key;
    const visual = source.visuals?.find(
      (v) => v.source === "upload" && visualKey(v) === key,
    );
    if (!visual || visuals.length >= MAX_VISUALS) return null;
    visuals.push(visual);
    brought.add(key);
    return key;
  };
  if (parts.includes("platforms")) patch.platforms = source.platforms ?? [];
  if (parts.includes("placements"))
    patch.placements = (source.placements ?? []).map((p) => ({
      id: newId(),
      label: p.label,
      visual: image(p.visual),
    }));
  if (parts.includes("phases"))
    patch.phases = (source.phases ?? []).map((p) => ({ ...p, id: newId() }));
  if (parts.includes("actions")) {
    const actions = { ...(target.actions ?? {}) };
    const dates = { ...(target.actionDates ?? {}) };
    for (const key of partContent(source, "actions", actionKeys)) {
      const choice = source.actions?.[key];
      if (choice)
        actions[key] = {
          ...choice,
          visuals: choice.visuals.flatMap((v) => image(v) ?? []),
        };
      const date = source.actionDates?.[key];
      if (date)
        dates[key] = {
          ...date,
          validated: false,
          visual: image(date.visual),
        };
    }
    patch.actions = actions;
    patch.actionDates = dates;
  }
  if (visuals.length > (target.visuals?.length ?? 0)) patch.visuals = visuals;
  return patch;
}
