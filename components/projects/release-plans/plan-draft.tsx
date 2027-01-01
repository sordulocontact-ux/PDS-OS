"use client";

import {
  createContext,
  useContext,
  useEffect,
  useOptimistic,
  useRef,
  useTransition,
  type ReactNode,
} from "react";

import { toast } from "@/components/ui/toast";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import { saveTitlePlan } from "@/lib/projects/title-plan/actions";
import type { TitlePlanConfig } from "@/lib/projects/title-plan/model";
import type { TitlePlanDetail } from "@/lib/projects/title-plan/queries";
import type { WriteResult } from "@/lib/utils/write-result";

const t = titleReleasePlans;

type PatchOf = (config: TitlePlanConfig) => TitlePlanConfig;

type PlanDraft = {
  projectId: string;
  plan: TitlePlanDetail;
  // The draft as the page shows it: what is being saved included.
  config: TitlePlanConfig;
  // Saves one part, from the latest draft; inside a transition (the saved
  // controls' own, useWriteSubmit).
  write: (patchOf: PatchOf) => Promise<WriteResult>;
  // The same from a click: its toast, its refusal in one.
  run: (patchOf: PatchOf, done?: string) => void;
};

const Context = createContext<PlanDraft | null>(null);

/**
 * The working draft of a title's plan, shared by every control of its page.
 * The database replaces a whole part at once (all the actions, all the
 * phases): two controls saved one after the other must each start from what
 * the other just changed, not from the page as it was loaded. `latest` holds
 * it, ahead of the server.
 */
export function PlanDraftProvider({
  projectId,
  plan,
  children,
}: {
  projectId: string;
  plan: TitlePlanDetail;
  children: ReactNode;
}) {
  const [config, show] = useOptimistic(
    plan.config,
    (now, patch: TitlePlanConfig) => ({ ...now, ...patch }),
  );
  const [, startTransition] = useTransition();
  const latest = useRef(plan.config);
  const server = useRef(plan.config);
  const writing = useRef(0);
  const refused = useRef(false);
  useEffect(() => {
    server.current = plan.config;
    if (writing.current === 0) latest.current = plan.config;
  }, [plan.config]);

  const write = async (patchOf: PatchOf): Promise<WriteResult> => {
    const patch = patchOf(latest.current);
    latest.current = { ...latest.current, ...patch };
    writing.current += 1;
    show(patch);
    let result: WriteResult;
    try {
      result = await saveTitlePlan(projectId, plan.planId, patch);
    } catch {
      result = { ok: false, error: t.errors.failed };
    }
    writing.current -= 1;
    if (!result.ok) refused.current = true;
    // What was refused is not in the draft: back to what the server holds.
    if (refused.current && writing.current === 0) {
      latest.current = server.current;
      refused.current = false;
    }
    return result;
  };
  const run = (patchOf: PatchOf, done: string = t.forms.saved) =>
    startTransition(async () => {
      const result = await write(patchOf);
      if (result.ok) toast.success(done);
      else toast.error(result.error);
    });
  return (
    <Context value={{ projectId, plan, config, write, run }}>
      {children}
    </Context>
  );
}

export function usePlanDraft(): PlanDraft {
  const draft = useContext(Context);
  if (!draft) throw new Error("usePlanDraft outside PlanDraftProvider");
  return draft;
}
