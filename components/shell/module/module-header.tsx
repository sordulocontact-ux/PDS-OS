import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";

import { ModuleCrumbs, type ModuleCrumb } from "./module-crumbs";
import { ModuleMenuSlot } from "./module-menu-slot";
import { StepWhyProvider } from "./step-why";
import { ModuleFacts, type ModuleFact } from "./module-facts";
import { SubModuleTabs, type SubModuleTab } from "./sub-module-tabs";

type Tone = React.ComponentProps<typeof StatusBadge>["tone"];

/** The h1 of a module's head, for a heading drawn by a page (`heading`). */
export const moduleTitleClass =
  "min-w-0 text-[length:var(--type-display-module)] leading-[var(--type-display-module-lh)] break-words";

export type ModuleHeaderProps = {
  // « Module / [sous-module /] Étape »; the last one is the page.
  crumbs: ModuleCrumb[];
  // The Marketing's sub-modules only.
  tabs?: SubModuleTab[];
  // The module's name, the page's h1 (« Stratégie », « Master »).
  title: string;
  // In place of the h1: the title edited in place (a collective's title
  // named on its page, Sacha 27/11/2026), which draws its own h1 with
  // `moduleTitleClass` when it is not a field.
  heading?: React.ReactNode;
  // Under the title, quiet (the overview: « Mona Lys · Single »).
  subtitle?: string;
  // Before the title (the overview: the project's cover).
  media?: React.ReactNode;
  // On the right of the title, before its state: the open step's due date.
  meta?: React.ReactNode;
  // Why the open step matters, when the title is the step's: never written
  // under the title (Sacha, 27/11/2026), said by « Qui fait quoi » among the
  // actions (StepWhyProvider).
  why?: string;
  // The workflow's state, on the right of the title's line (Distribution:
  // « En attente »).
  status?: { label: string; tone: Tone };
  // On the right of the title: « Qui fait quoi », « Ajouter une dépense ».
  actions?: React.ReactNode;
  facts?: ModuleFact[];
  className?: string;
};

/**
 * The head of every module (proto « Projet complet », docs/DESIGN.md § 4,
 * « En-tête de module »): the trail, laid in the bar at the top of the page
 * (Figma PDS OS 304:20801: ProjectFrame draws the bar and positions this
 * header's trail in it, no positioned box between them), the Marketing's
 * pills, the 30 px title with its state and its actions, then the module's
 * own facts when it gives some. On a module page with a journey the title is
 * the open step's, with its due date (`meta`) (proto « Mise en page des
 * modules », Sacha 10/11/2026); its why is no longer under it but in « Qui
 * fait quoi » (Sacha, 27/11/2026: the heads were too loaded). Server-safe and stateless. `data-module-header` lets the project layout drop its own
 * default header when a page renders one (docs/ARCHITECTURE.md § 3 ter).
 */
export function ModuleHeader({
  crumbs,
  tabs,
  title,
  heading: headingSlot,
  subtitle,
  media,
  meta,
  why,
  status,
  actions,
  facts,
  className,
}: ModuleHeaderProps) {
  const heading = headingSlot ?? <h1 className={moduleTitleClass}>{title}</h1>;
  return (
    <header
      data-module-header=""
      className={cn("flex min-w-0 flex-col gap-5", className)}
    >
      <ModuleCrumbs
        crumbs={crumbs}
        className="absolute inset-x-0 top-0 flex h-[var(--project-bar-height)] items-center overflow-hidden px-6"
      />
      {tabs && tabs.length > 0 && <SubModuleTabs tabs={tabs} />}
      {/* Proto `.headrow`: the title on the left, its state on the right of
          the line, before the actions. */}
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {media || subtitle ? (
            // Never narrower than 16rem (or the whole line): on a phone the
            // state and actions wrap under the title instead of crushing it.
            <div className="flex min-w-[min(100%,16rem)] flex-1 items-center gap-4 sm:gap-5">
              {media}
              <div className="flex min-w-0 flex-col gap-1">
                {heading}
                {subtitle && (
                  <p className="text-[length:var(--type-body-md)] leading-[var(--type-body-md-lh)] text-[color:var(--text-secondary)]">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
          ) : (
            heading
          )}
          {/* After the actions, an empty slot where a step portals its own
              « ⋯ » (« Signaler un blocage », « Noter une information »:
              StepTools); the row hides while it holds nothing else. */}
          <div className="flex flex-wrap items-center gap-2.5 [&:has(>[data-module-menu]:only-child:empty)]:hidden">
            {meta}
            {status && (
              <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
            )}
            <StepWhyProvider why={why ?? null}>{actions}</StepWhyProvider>
            <ModuleMenuSlot />
          </div>
        </div>
        {/* Right under the title (« Échéance du projet … »), not a block of
            its own 20 px below the line of buttons (Sacha, 29/11/2026). */}
        {facts && <ModuleFacts facts={facts} />}
      </div>
    </header>
  );
}

export type { ModuleCrumb, ModuleFact, SubModuleTab };
