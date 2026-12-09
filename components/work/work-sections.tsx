"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";

import { PageHeader } from "@/components/shell/page-header";
import { AddTaskButton } from "@/components/work/add-task-button";
import { TabBar } from "@/components/ui/tab-bar";
import { work } from "@/lib/i18n/fr/work";
import { cn } from "@/lib/utils";
import {
  SECTION_PARAM,
  TASKS_SECTION_VALUE,
  WORK_SECTIONS,
  type WorkSection,
} from "@/lib/work/sections";

const fr = { work };

/**
 * The two sections of the Travail: what the projects ask, and « Mes
 * tâches », the person's own to-do list (retour du 31/10/2026). Both are
 * already on the page: a tab shows one at once, without a new request, and
 * the URL keeps it (shared, reloaded) like the tabs of the list below. At
 * the head, « Ajouter une tâche » (retour du 09/11/2026, in place of « Voir
 * le calendrier », in the sidebar anyway): once added, « Mes tâches » shows.
 */
export function WorkSections({
  title,
  descriptions,
  today,
  initial,
  actions,
  tasks,
}: {
  title: string;
  descriptions: Record<WorkSection, string>;
  today: string;
  initial: WorkSection;
  actions: React.ReactNode;
  tasks: React.ReactNode;
}) {
  const t = fr.work.tabs;
  const params = useSearchParams();
  const pathname = usePathname();
  const [section, setSection] = useState<WorkSection>(initial);

  const select = (next: WorkSection) => {
    setSection(next);
    const url = new URLSearchParams(params.toString());
    if (next === "tasks") url.set(SECTION_PARAM, TASKS_SECTION_VALUE);
    else url.delete(SECTION_PARAM);
    const text = url.toString();
    window.history.replaceState(
      null,
      "",
      text ? `${pathname}?${text}` : pathname,
    );
  };

  const add = <AddTaskButton today={today} onAdded={() => select("tasks")} />;

  return (
    <>
      <PageHeader
        title={title}
        description={descriptions[section]}
        action={add}
        list
        toolsAction
      />
      {/* The two sections as underlined tabs in every style (Sacha,
          30/11/2026): a tab changes what is listed, a segmented control
          filters it (Tout | À faire | À valider, under). The rule runs
          under the action too, the tabs at the foot of the line and the action
          above the rule; in the classic style the header shows it. */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-end sm:justify-between sm:shadow-[inset_0_-1px_0_var(--border-hairline)]">
        <div className="min-w-0 flex-1">
          <TabBar
            label={t.label}
            items={WORK_SECTIONS.map((key) => ({
              label: t[key],
              current: section === key,
              onSelect: () => select(key),
            }))}
          />
        </div>
        <div className="shrink-0 sm:pb-2 classic:hidden">{add}</div>
      </div>
      {/* Both kept mounted: their state (search, filters, a task being
          written) survives a switch. */}
      <div
        className={cn("flex flex-col gap-5", section !== "actions" && "hidden")}
      >
        {actions}
      </div>
      <div
        className={cn("flex flex-col gap-5", section !== "tasks" && "hidden")}
      >
        {tasks}
      </div>
    </>
  );
}
